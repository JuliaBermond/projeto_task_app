import multer from 'multer'; 


const upload = multer({
    limits: {
        fileSize: 1000000
    },
    fileFilter(req, file, callback) {
        if (!file.originalname.match(/\.(png|jpg|jpeg)$/i)) {
            return callback(new Error('Arquivo não é uma imagem.'));
        }
        callback(undefined, true);
    }
    
});



export const avatarFileUpload = upload.single('avatar'); // middleware para upload de arquivo (imagem) com o nome 'avatar'