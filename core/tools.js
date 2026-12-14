const path = require('path')
const ExtractTextPlugin = require('extract-text-webpack-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')

// manifest/vendor 청크를 공유하는 페이지 엔트리
exports.PAGE_CHUNKS = ['tab', 'popup', 'options', 'panel', 'devtools']

exports.htmlPage = (title, filename, chunks, template) => new HtmlWebpackPlugin({
  title,
  hash: true,
  cache: true,
  inject: 'body',
  filename: './pages/' + filename + '.html',
  template: template || path.resolve(__dirname, './page.ejs'),
  appMountId: 'app',
  chunks
})


exports.cssLoaders = (options = {}) => {
  let loaders = {}
  let prePprocessors = {
    css: {},
    postcss: {},
    less: { loader: 'less'},
    sass: { loader:'sass', options: { implementation: require('sass'), indentedSyntax: true } },
    scss: { loader:'sass', options: { implementation: require('sass') } },
    stylus: { loader: 'stylus' },
    styl: { loader: 'stylus' }
  }
  for(let key in prePprocessors) {
    let loader = [{
      loader: 'css-loader',
      options: {
        minimize: process.env.NODE_ENV === 'production'
      }
    }]
    if (prePprocessors[key].loader) {
      loader.push({
        loader: prePprocessors[key].loader + '-loader',
        options: Object.assign({}, prePprocessors[key].options, { sourceMap: options.sourceMap })
      })
    }
    if (options.extract) {
      loaders[key] = ExtractTextPlugin.extract({ use: loader, fallback: 'vue-style-loader', publicPath: '../' })
    } else {
      loaders[key] = ['vue-style-loader'].concat(loader)
    }
  }
  return loaders;
}
exports.styleLoaders = function (options) {
  const output = []
  const loaders = exports.cssLoaders(options)
  for (const extension in loaders) {
    const loader = loaders[extension]
    output.push({
      test: new RegExp('\\.' + extension + '$'),
      use: loader
    })
  }
  return output
}

// src/manifest.js 를 build/manifest.json 으로 출력한다 (watch 모드에서 manifest.js 변경도 반영).
exports.ManifestPlugin = class ManifestPlugin {
  constructor(manifestPath) {
    this.manifestPath = manifestPath
  }
  apply(compiler) {
    compiler.plugin('emit', (comp, done) => {
      delete require.cache[require.resolve(this.manifestPath)]
      const source = JSON.stringify(require(this.manifestPath), null, 2)
      comp.fileDependencies.push(this.manifestPath)
      comp.assets['manifest.json'] = { source: () => source, size: () => source.length }
      done()
    })
  }
}
