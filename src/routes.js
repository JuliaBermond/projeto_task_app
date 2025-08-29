import express from 'express'
const route = express.Router();

import multer from 'multer'; 
import { createUser, logUserin, logUserOut, updateUser, deleteUser, getProfile, uploadAvatarFile, deleteAvatarFile, getAvatarById } from './controllers/usersController.js';
import { createTask, readTasks, getTask, updateTask, deleteTask } from './controllers/tasksController.js';
import { auth } from '../src/middleware/auth.js';
import { avatarFileUpload } from '../uploads/multerFunctions/uploadAvatar.js'; // middleware para upload de arquivos (imagens)



route.post('/createuser', createUser); 
route.post('/users/login', logUserin); 
route.post('/users/logout', auth, logUserOut)
route.get('/users/me', auth, getProfile); 
route.delete('/users/delete/me', auth, deleteUser); 
route.patch('/users/update/me', auth, updateUser); 



route.post('/createtask', auth, createTask); 
route.get('/tasks', auth, readTasks); 
route.get('/tasks/:id', auth, getTask);
route.patch('/tasks/update/:id', auth, updateTask); 
route.delete('/tasks/delete/:id', auth, deleteTask); 



route.post('/users/me/avatar', auth, avatarFileUpload , uploadAvatarFile,  (error, req, res, next) => {
    res.status(400).send({ error: error.message });
}); //rota para  fazer upload de um avatar(foto)
route.delete('/users/me/avatar', auth, deleteAvatarFile);
//rota para deletar o avatar do usuário logado
route.get('/users/:id/avatar', getAvatarById);



export default route;