const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  // ផ្លាស់ប្តូរទៅ file JS ដែលមានពិតប្រាកដក្នុង repo របស់អ្នក
  entry: './assets/auth.js',
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'public'),
    publicPath: './',
    clean: false,
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './index.html',
      filename: 'index.html',
      inject: 'body',
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: 'login.html', to: 'login.html', noErrorOnMissing: true },
        { from: 'glreports.html', to: 'glreports.html', noErrorOnMissing: true },
        { from: 'dialy-ODM-re.html', to: 'dialy-ODM-re.html', noErrorOnMissing: true },
        { from: 'assets', to: 'assets', noErrorOnMissing: true },
      ],
    }),
  ],
};
