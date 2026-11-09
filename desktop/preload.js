/* Rezerva for Windows: gives the page the same window.AndroidBridge the phone apps provide.
   Calls that return a value wait for the Windows side (sendSync); the others answer later through
   the page's window.on… callbacks. Phone-only features (torch, battery saver, screen brightness,
   home-screen shortcuts, QR scanning with the camera) are left out, and the page hides them. */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const call = (cmd, ...a) => {
  const r = ipcRenderer.sendSync('rz-sync', cmd, a);
  if (r && typeof r === 'object' && r.error) throw new Error(r.error);
  return r;
};
const post = (cmd, ...a) => ipcRenderer.send('rz', cmd, a);

contextBridge.exposeInMainWorld('RZ_DESKTOP', { platform: 'windows' });
contextBridge.exposeInMainWorld('AndroidBridge', {
  load: () => call('load'),
  save: j => { call('save', j); },
  version: () => call('version') || '',
  installId: () => call('installId') || '',
  qrMatrix: t => call('qr', t) || '0:',
  schedule: (h, on) => post('schedule', h, on),
  testNotification: l => post('test', l),
  openUrl: u => post('openUrl', u),
  exportFile: (n, m, c) => post('export', n, m, c),
  shareFile: (n, m, c) => post('export', n, m, c),
  importFile: () => post('import'),
  keepScreenOn: on => post('keepOn', !!on),
  pickLeaflet: (id, mode) => post('pickLeaflet', id, mode),
  openLeaflet: (f, m) => post('openLeaflet', f, m),
  deleteLeaflet: f => post('deleteLeaflet', f),
  printHtml: (h, n) => post('print', h, n),
  emNotify: () => {},
  backupStatus: () => call('backupStatus') || '{}',
  backupSetPassword: p => call('backupSetPassword', p) === true,
  backupForget: () => { call('backupForget'); },
  backupChooseFolder: () => post('backupFolder'),
  backupRun: (s, l) => post('backupRun', s, l),
  backupSaveCopy: (s, l) => post('backupCopy', s, l),
  backupReveal: (t, p) => post('backupReveal', t, p),
  backupRestore: p => post('backupRestore', p),
  backupRestoreCancel: () => post('backupRestoreCancel')
});
