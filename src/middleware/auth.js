import jwt from 'jsonwebtoken'
import {User} from '../models/user.js'


//middleware destinado a autenticar o usuário, verificando se o token de autenticação é válido.
export const auth = async (req, res, next) =>{

    try{
        const token = req.header('Authorization').replace('Bearer ', '')
        const decoded = jwt.verify(token, process.env.JWT_SECRET) 
        const user = await User.findOne({ _id: decoded._id, 'tokens.token': token })

        if (!user) {
            throw new Error()
        }

        req.token = token 
        req.user = user 

        next()

    } catch (error) {
        res.status(401).send({ error: 'Por favor, faça login para continuar.' })
    }
}