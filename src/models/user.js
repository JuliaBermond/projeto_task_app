import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { Tasks } from './task.js'; 


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },

    age: {
        type: Number,
        default: 0,
        validate(value) {
            if (value < 0) {
                throw new Error('Idade deve ser número positivo');
            }
        }
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error('Email inválido');
            }
        },
        unique: true
    },

    password: {
        type: String,
        required: true,
        trim: true,
        minlength: 7,
        validate(value) {
            if (value.toLowerCase().includes('password')) {
                throw new Error('Senha inválida');
            }
        },
    },

    tokens: [
        {
            token: {
                type: String,
                required: true
            }
        }
    ],

    avatar: {
        type: Buffer
    }
}, {
    timestamps: true 
});


userSchema.virtual('tasks', {
    ref: 'Task', 
    localField: '_id', // campo local que referencia o modelo Task
    foreignField: 'owner' // campo que referencia o modelo User
})

//criando método estático para autenticar o usuário. Esse método é chamado quando o usuário tenta fazer login. O método recebe o email e a senha do usuário e verifica se o usuário existe e se a senha está correta;
userSchema.statics.findByCredentials = async (email, password) => {
    const user = await User.findOne({ email });
    
    if (!user) {
        throw new Error('Não foi possível fazer o login')
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
        throw new Error('Senha inválida')
    }
    return user;
}

//método para gerar o token de autenticação - método de instância
userSchema.methods.generateAuthToken = async function () {
    const user = this;
    const token = await jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET); 
    user.tokens = user.tokens.concat({ token });
    await user.save();
    
    return token;
}

// Método para converter o objeto do usuário em um objeto javascript puro - método de instância
// isso é necessário para não retornar a senha e os tokens do usuário quando ele for convertido em JSON
userSchema.methods.toJSON = function () {
    const user = this;
    const userObject = user.toObject(); // converte o objeto mongoose para um objeto javascript puro
    
    delete userObject.password; // remove a senha do objeto
    delete userObject.age; // remove a idade do objeto
    delete userObject.tokens; // remove os tokens do objeto
    delete userObject.avatar; // remove o avatar do objeto
    
    return userObject; // retorna o objeto sem a senha e os tokens
}

// middleware para criptografar a senha - Hash 
userSchema.pre('save', async function (next) {
    const user = this;
    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8);
    }
    next(); 
});

// middleware para deletar as tarefas do usuário quando ele for deletado
userSchema.pre('remove', async function (next) {
    const user = this;
    await Tasks.deleteMany({ owner: user._id }); 
    next();
});


export const User = mongoose.model('User', userSchema);


