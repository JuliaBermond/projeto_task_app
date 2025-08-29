import jwt from 'jsonwebtoken'; 
import multer from 'multer'; 
import sharp from 'sharp'; 

import {User} from '../models/user.js'; 


export const createUser = async (req, res) => {
    try {
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) {
            return res.status(400).send({ error: 'Usuário com este e-mail já existe.' });
        }

        const user = new User({
            name: req.body.name,
            age: req.body.age,
            email: req.body.email,
            password: req.body.password,
        });

        await user.save();

        const token = await user.generateAuthToken();
        res.status(201).send({ user, token }); // retorna o usuário e o token
    } catch (error) {
        res.status(500).send({ error: 'Erro ao criar usuário.', details: error.message });
    }
};


export const logUserin = async (req, res) => {
    try{
        const email = req.body.email
        const password = req.body.password

        const user = await User.findByCredentials(email, password)

        const token = await user.generateAuthToken() // método que gera o token

        res.send({ user, token }) 

    }catch (error) {
            res.status(400).send({ error: 'Erro ao fazer login.' })
    }
}


export const logUserOut = async (req, res) => {
    try {
        req.user.tokens = req.user.tokens.filter(token => {
            return token.token !== req.token // remove o token do usuário
        })

        await req.user.save() 

        res.send()
    } catch (error) {
        res.status(500).send(error)
    }
}


export const getProfile = async (req, res) =>{
    try{
        res.send(req.user) // retorna o usuário logado
    }catch(error){
        res.status(500).send(error)
    }
}


export const updateUser = async (req, res) => {

    const updates = Object.keys(req.body);
    const allowedUpdates = ['name', 'age', 'email', 'password'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Campos de atualização inválidos.' });
    }

    try {
        updates.forEach(update => {
            // Atualiza apenas os campos presentes no req.body
            req.user[update] = req.body[update];
        });

        await req.user.save(); // middleware de senha 

        res.send(req.user);
    } catch (error) {
        res.status(400).send(error); 
    }
};

export const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.user._id);
        if (!deletedUser) {
            return res.status(404).send({ error: 'Usuário não encontrado.' });
        }
        res.send(deletedUser); 

    } catch (error) {
        res.status(500).send({ error: 'Erro interno', details: error.message });
    }
};


/////FILES //////////////////
export const uploadAvatarFile = async (req, res) => {
    if (!req.file) {
        // Caso não haja arquivo, retorna erro
        return res.status(400).send({ error: 'Nenhum arquivo foi enviado.' });
    }

    try{

        const buffer = await sharp(req.file.buffer).resize({
            width: 250,
            height: 250,
            fit: sharp.fit.cover, // cobre a área de redimensionamento
            position: 'center' // centraliza a imagem
        }).png().toBuffer();// redimensiona a imagem para o tamanho padrão e converte para png
        
        req.user.avatar = buffer; // armazena o avatar no usuário
        await req.user.save(); // salva o usuário com o novo avatar
        res.status(200).send({ message: 'Avatar atualizado com sucesso.' });

    } catch (error) {
        res.status(500).send({ error: 'Erro ao atualizar o avatar.', details: error.message });
    }
    // Caso o upload tenha sido feito com sucesso, retorna o json com os dados do arquivo enviado
};

export const deleteAvatarFile = async (req, res) => {
    try {
        req.user.avatar = undefined; // remove o avatar do usuário
        await req.user.save(); // salva o usuário sem o avatar
        res.status(200).send({ message: 'Avatar deletado com sucesso.' });
    } catch (error) {
        res.status(500).send({ error: 'Erro ao deletar o avatar.', details: error.message });
    }
}

export const getAvatarById = async(req, res) =>{
    try{
        const user = await User.findById(req.params.id) 
        if (!user || !user.avatar) {
            throw new Error('Usuário ou avatar não encontrado.');
        }

        res.set('Content-Type' , 'image/png')
        
        res.send(user.avatar)
    } catch(error){
        res.status(404).send()
    }
}