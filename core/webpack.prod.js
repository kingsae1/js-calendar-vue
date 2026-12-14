const fs = require('fs');
const path = require('path');
const webpack = require('webpack');
const merge = require('webpack-merge');
const baseWebpack = require('./webpack.base');
const CleanWebpackPlugin = require('clean-webpack-plugin');
const ExtractTextPlugin = require('extract-text-webpack-plugin');
const OptimizeCSSPlugin = require('optimize-css-assets-webpack-plugin');
const { styleLoaders, PAGE_CHUNKS } = require('./tools');
module.exports = merge(baseWebpack, {
  devtool: false,
  module: {
    rules: styleLoaders({ extract: true, sourceMap: true }),
  },
  plugins: [
    new CleanWebpackPlugin(['build'], { root: path.join(__dirname, '..') }),
    new webpack.NoEmitOnErrorsPlugin(),
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': '"production"',
    }),
    new OptimizeCSSPlugin({
      cssProcessorOptions: {
        safe: true,
      },
    }),
    new ExtractTextPlugin({
      filename: 'css/[name].[contenthash].css',
    }),
    new webpack.HashedModuleIdsPlugin(),
    new webpack.optimize.CommonsChunkPlugin({
      name: 'vendor',
      // 페이지 엔트리만 공통 청크로 묶는다. content/inject 스크립트는 단독 실행되어야 하므로 제외.
      chunks: PAGE_CHUNKS,
      minChunks: function(module) {
        return (
          module.resource &&
          /\.js$/.test(module.resource) &&
          module.resource.indexOf(path.join(__dirname, '../node_modules')) === 0
        );
      },
    }),
    new webpack.optimize.CommonsChunkPlugin({
      name: 'manifest',
      chunks: ['vendor'],
    }),
  ],
});
