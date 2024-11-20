export default {
    createOldCatalogs: false,
    defaultValue: '',
    indentation: 4,

    contextSeparator: '_',
    // If you want to use plain english keys, separators such as `.` and `:` will conflict. You might want to set `keySeparator: false` and `namespaceSeparator: false`. That way, `t('Status: Loading...')` will not think that there are a namespace and three separator dots for instance.
    keySeparator: false,
    namespaceSeparator: false,
  
    locales: ['en', 'sl'],
    output: 'src/locales/$LOCALE/$NAMESPACE.json',
}