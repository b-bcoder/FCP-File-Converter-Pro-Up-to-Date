const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
	getFfmpegPath: () => ipcRenderer.invoke('fcp:get-ffmpeg-path'),
	openMediaToolsWindow: () => ipcRenderer.invoke('fcp:open-media-tools-window'),
	closeMediaToolsWindow: () => ipcRenderer.invoke('fcp:close-media-tools-window'),
	processMediaTool: (options) => ipcRenderer.invoke('fcp:process-media-tool', options),
	getGpuInfo: () => ipcRenderer.invoke('fcp:get-gpu-info'),
	checkForUpdate: () => ipcRenderer.invoke('fcp:check-for-update'),
	downloadAndInstallUpdate: (update) => ipcRenderer.invoke('fcp:download-and-install-update', update),
	cancelConversion: () => ipcRenderer.invoke('fcp:cancel-conversion'),
	cancelFileConversion: (operationId) => ipcRenderer.invoke('fcp:cancel-file-conversion', operationId),
	convertMedia: (fileData, fileName, targetFormat, operationId) =>
		ipcRenderer.invoke('fcp:convert-media', fileData, fileName, targetFormat, operationId),
		getFilePath: (file) => webUtils.getPathForFile(file),
	transcribeAudio: (fileData, fileName, targetFormat) => ipcRenderer.invoke('fcp:transcribe-audio', fileData, fileName, targetFormat),
	onTranscriptionProgress: (callback) => {
		const listener = (_event, progress) => callback(progress);
		ipcRenderer.on('fcp:transcription-progress', listener);
		return () => ipcRenderer.removeListener('fcp:transcription-progress', listener);
	},
	onMediaProgress: (callback) => {
		const listener = (_event, progress) => callback(progress);
		ipcRenderer.on('fcp:media-progress', listener);
		return () => ipcRenderer.removeListener('fcp:media-progress', listener);
	},
	readFile: (filePath) => ipcRenderer.invoke('fcp:read-file', filePath),
	writeFile: (filePath, data) => ipcRenderer.invoke('fcp:write-file', filePath, data),
	chooseOutputDirectory: () => ipcRenderer.invoke('fcp:choose-output-directory'),
	getTempDirectory: () => ipcRenderer.invoke('fcp:get-temp-directory'),
	writeOutputFile: (filePath, data) => ipcRenderer.invoke('fcp:write-output-file', filePath, data),
	writeDebugReport: (options) => ipcRenderer.invoke('fcp:write-debug-report', options),
	setCrashLogLanguage: (language) => ipcRenderer.invoke('fcp:set-crash-log-language', language),
	writeCrashLog: (record) => ipcRenderer.invoke('fcp:write-crash-log', record),
	beginOperationLogBatch: () => ipcRenderer.invoke('fcp:begin-operation-log-batch'),
	completeOperationLogBatch: (status, summary) => ipcRenderer.invoke('fcp:complete-operation-log-batch', status, summary),
	getVaultStatus: () => ipcRenderer.invoke('fcp:get-vault-status'),
	createVault: (options) => ipcRenderer.invoke('fcp:create-vault', options),
	disableVault: () => ipcRenderer.invoke('fcp:disable-vault'),
	saveVaultFile: (options) => ipcRenderer.invoke('fcp:save-vault-file', options),
	listVaultFiles: (options) => ipcRenderer.invoke('fcp:list-vault-files', options),
	exportVaultFile: (options) => ipcRenderer.invoke('fcp:export-vault-file', options),
	deleteVaultFile: (options) => ipcRenderer.invoke('fcp:delete-vault-file', options),
	stageFile: (fileData, fileName) => ipcRenderer.invoke('fcp:stage-file', fileData, fileName),
	cleanupStagedFile: (filePath) => ipcRenderer.invoke('fcp:cleanup-staged-file', filePath),
	extractArchive: (filePath, outputDirectory, fileName, password) => ipcRenderer.invoke('fcp:extract-archive', filePath, outputDirectory, fileName, password),
	compressFolders: (folderPaths, format, outputDirectory) => ipcRenderer.invoke('fcp:compress-folders', folderPaths, format, outputDirectory),
	createZipFile: () => ipcRenderer.invoke('fcp:create-zip-file'),
	appendZipFile: (filePath, data) => ipcRenderer.invoke('fcp:append-zip-file', filePath, data),
	cleanupZipFile: (filePath) => ipcRenderer.invoke('fcp:cleanup-zip-file', filePath),
	deleteSourceFile: (filePath) => ipcRenderer.invoke('fcp:delete-source-file', filePath),
	saveFile: (options) => ipcRenderer.invoke('fcp:save-file', options),
	getWallpaper: () => ipcRenderer.invoke('fcp:get-wallpaper'),
	chooseWallpaper: () => ipcRenderer.invoke('fcp:choose-wallpaper'),
	disableWallpaper: () => ipcRenderer.invoke('fcp:disable-wallpaper'),
});
