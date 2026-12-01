import { chromium } from 'playwright';

export function openBrowser() {
  const executablePath = process.env.UIYARD_CHROME;
  return chromium.launch({
    ...(executablePath ? {executablePath} : {channel: process.env.UIYARD_BROWSER || 'chrome'}),
    args: ['--enable-unsafe-swiftshader'],
  });
}
