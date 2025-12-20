const { execSync } = require('child_process')
const { assert } = require('console')
const fs = require('fs')

// Files that will be rendered directly
const DIRECT = [
    
]

// Icons with capacity (micromobility and parking)
const MICROMOBILITY_PROVIERS = [
    "jcdecauxljubljana", "jcdecauxmaribor", "micikel", "scbikes", "nextbike",
    "kvik",
    "sharengo", "avant2go", "greengo",
    "parking",
]

const MICROMOBILITY_CAPACITIES = [
    "many", "no_data", "none", "some",
]

// TRANSIT icons will be generated with all of these colors
const COLORS = {
    bus: {
        celebus: "#FAB812",
        lpp: "#006942",
        marprom: "#7F0000",
        ijpp: "#004E96",
        arrivamp: '#24B7C7',
        mokranj: '#AF1A44',
        mokrsko: '#00A652',
        unknown: "#3e3e3e",
    },
    rail: {
        ijpp: "#19AEEE",
    }
}

// Move to script file directory
process.chdir(__dirname)

ensureSpreet()

// Delete old generated files
if (!fs.existsSync("output"))
    fs.mkdirSync("output")
fs.readdirSync("output").forEach(f => fs.unlinkSync(`output/${f}`))
// fs.readdirSync("../public/icons/").forEach(f => fs.unlinkSync(`../public/icons/${f}`))

console.log("Generating SVG icons from templates...")

// Copy some icons directly
for (const icon of DIRECT) {
    const svg = read(`direct/${icon}.svg`)
    write(svg, `${icon}.svg`)
}

// Generate base+capacity and detail+capacity icons for micromobility
for (const type of ["", "_detail"]) {
    for (const capacity of MICROMOBILITY_CAPACITIES) {
        const template = `templates/micromobility${type}_${capacity}.svg`
        const svg = read(template);

        for (const provider of MICROMOBILITY_PROVIERS) {
            const svg_provider = embed(svg, `providers/${provider}.svg`)
            write(svg_provider, `${provider}${type}_${capacity}.svg`)
        }
    }
}

// Generate micromobility_single for floating systems
for (const provider of MICROMOBILITY_PROVIERS) {
    const svg = read(`templates/micromobility_single.svg`)
    const svg_provider = embed(svg, `providers/${provider}.svg`)
    write(svg_provider, `${provider}_single.svg`)
}

// Generate different colors of bus/rail stations
for (const type in COLORS) {
    const svg = read(`templates/${type}.svg`);
    for (const provider in COLORS[type]) {
        const color = COLORS[type][provider];
        const svg_colored = recolor(svg, color);
        write(svg_colored, `${provider}_${type}.svg`);
    }
}

console.log("Generating sprites generates SVGs...")

// Generate sprites
if (!fs.existsSync("../public/sprites"))
    fs.mkdirSync("../public/sprites")
execSync("./spreet --ratio 1 --minify-index-file output ../public/sprites/sprites", console.log)
execSync("./spreet --ratio 2 --minify-index-file output ../public/sprites/sprites@2x", console.log)

console.log("DONE!")

function read(file) {
    return fs.readFileSync(file).toString()
}

function write(contents, file) {
    const outname = `./output/${file}`
    fs.writeFileSync(outname, contents)
}


function embed(template, external_path) {
    assert(fs.existsSync(external_path), external_path + " does not exist!")
    const XLINK_RE = /xlink:href=".+?"/g
    return template.replaceAll(XLINK_RE, `xlink:href="../${external_path}"`)
}

function recolor(template, color) {
    const COLOR_RE = /#c14bc1/g
    return template.replaceAll(COLOR_RE, color)
}

function spreetDownloadName() {
    if (process.platform == 'win32')
        return 'spreet-x86_64-pc-windows-msvc.zip'
    if (process.platform == 'darwin') {
        if (process.arch == 'arm64')
            return 'spreet-aarch64-apple-darwin.tar.gz'
        else
            return 'spreet-x86_64-apple-darwin.tar.gz'
    }
    if (process.platform == 'linux') {
        if (process.arch.includes('arm'))
            return 'spreet-arm-unknown-linux-gnueabihf.tar.gz'
        else
            return 'spreet-x86_64-unknown-linux-musl.tar.gz'
    }
}

function ensureSpreet() {
    if (fs.existsSync("spreet") || fs.existsSync("spreet.exe")) 
        return
    
    console.log("spreet binary not found, downloading it...")
    const filename = spreetDownloadName();
    const downloadUrl = `https://github.com/flother/spreet/releases/download/v0.11.0/${filename}`
    
    execSync(`wget '${downloadUrl}'`)
    // Apparently tar can extract zips on Windows
    execSync(`tar -xf '${filename}'`)
    
    fs.unlinkSync(filename)
}