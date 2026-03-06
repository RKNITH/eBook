const ImageKit = require("imagekit");

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

/**
 * Upload a file buffer to ImageKit
 * @param {Buffer} fileBuffer - File data as Buffer
 * @param {string} fileName - Name for the file
 * @param {string} folder - ImageKit folder path e.g. "/books/covers"
 * @returns {Promise<{url: string, fileId: string}>}
 */
const uploadToImageKit = (fileBuffer, fileName, folder = "/ebook-reader") => {
    return new Promise((resolve, reject) => {
        imagekit.upload(
            {
                file: fileBuffer,
                fileName,
                folder,
                useUniqueFileName: true,
                tags: ["ebook-reader"],
            },
            (error, result) => {
                if (error) {
                    reject(new Error(`ImageKit upload failed: ${error.message}`));
                } else {
                    resolve({
                        url: result.url,
                        fileId: result.fileId,
                        name: result.name,
                    });
                }
            }
        );
    });
};

/**
 * Delete a file from ImageKit by fileId
 * @param {string} fileId
 */
const deleteFromImageKit = (fileId) => {
    return new Promise((resolve, reject) => {
        imagekit.deleteFile(fileId, (error, result) => {
            if (error) {
                reject(new Error(`ImageKit delete failed: ${error.message}`));
            } else {
                resolve(result);
            }
        });
    });
};

module.exports = { imagekit, uploadToImageKit, deleteFromImageKit };