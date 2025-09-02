# README for developers

## Stack

**Frontend framework:** React   
**Application framework:** Vite.js   
**Map engine:** Maplibre GL JS   
**Mobile app packaging:** Capacitor JS   

## Getting started

As with most NodeJS projects, start by installing the dependencies:

```sh
npm install --include=dev
```

Before building the app, some assets need to be generated:

```sh
npm run generate
```

This is short for the following tasks, which you might need to manually run when developing:

```sh
# Generate icon sprites from the SVG templates in icons/
npm run generate:icons
# Generate backend API bindings
npm run generate:bindings:baapi
# Generate the Capacitor assets for building the mobile apps
npm run generate:assets:capacitor
```

You can now run the development server with:

```sh
npm run dev
```

## URL router

We're using TanStack Router in file-based routing mode for handling URL routing. To create a new route, create a new file in the `src/routes/` directory according to the naming scheme.

### Linking

Moving between screens in the app should be done with links instead of click handlers wherever possible, as this improves accessibility and enables features such as open in new tab.

You can turn any component into a link component and use it like this:

```tsx
import { Link } from '@tanstack/react-router'
const LinkButton = createLink(Button);

return (
    <LinkButton
        variant="contained"
        size="large"
        to='/plan/$mode/$coordinates/$datetime/$type/$page'
        params={{
            mode: ...,
            coordinates: ...,
            datetime: ...,
            ...
        }}
    >
        Button text
    </LinkButton>
)

```

## Translations

Translations are handled using `i18next`. In React code, you can use a translation like so:
```tsx
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
return <div>{t('hello_world')}</div>
```

You can edit the translations by editing JSON files in `src/locale/`.

When new strings are added, generate the translation files using:

```sh
npm run translate
```

Plural values are handled like this:

```tsx
return <div>{t('number_stops', { count: stops.length })}</div>
```

this needs the following translation file values:

`sl/translations.json`:

```json
{
    "number_stops_one": "{{count}} postaja",
    "number_stops_two": "{{count}} postaji",
    "number_stops_few": "{{count}} postaje",
    "number_stops_other": "{{count}} postaj",
}
```

`en/translations.json`:

```json
{
    "number_stops_one": "{{count}} stop",
    "number_stops_other": "{{count}} stops",
}
```

## Map icons

The icons on the map are bundled into a spritesheet at compile time based on SVG templates in the `icons/` folder. See the `icons/generate.cjs` script for more information on how the templates work.

When an icon template is changed, you need to rebuild the spritesheet using:

```sh
npm run generate:icons
```

When referencing any of our icons in a MapLibre style definition, you need to namespace it correctly, e.g.:

```typescript
{layout: {
  'icon-image': namespaceIconExpression(['get', 'icon']),
}}
```

