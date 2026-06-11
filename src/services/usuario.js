import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

import usuariosRaw from '../models/usuario.js'

let usuarios = [...usuariosRaw]
let contadorUsuarios = usuarios.length;

const generarToken = (nombre, usuario) => {
    return jwt.sign({nombre,usuario},
    'zMxNgV1cjUcjKnSCOZykseZaoYvUVPBtYqBOTZmJW2P',
    { expiresIn: '7d'}
    )
}

const registrar = async ({ nombre, usuario, password }) => {

    if (!usuario || !password || !nombre) {
        return {
            success: false,
            message: 'Proporcione los campos requeridos. '
        }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const nuevoUsuario = {
        id: ++contadorUsuarios,
        nombre,
        usuario,
        password: hashedPassword,
        createdAt: new Date()
    }

    usuarios.push(nuevoUsuario);

    const token = generarToken(nombre,usuario);

    return {
        success: true,
        message: "Usuario creado exitosamente",
        token,
        usuario: nuevoUsuario
    }
}

const login = async ({usuario, password}) => {

    console.log({usuario,password})

    if (!usuario || !password) {
        return {
            success: false,
            message: "Usuario o password incorrectos."
        }
    }

    const usr = usuarios.find(u => u.usuario == usuario);
    console.log('USR:')
    console.log(usr)
    if (!usr) {
        return {
            success: false,
            message: "Usuario o password incorrectos."
        }
    }

    console.log({ password, op: usr.password })

    const isPasswordValid = await bcrypt.compare(password, usr.password);

    console.log(isPasswordValid) 

    if (!isPasswordValid) {
        return {
            success: false,
            message: "Usuario o password incorrectos."
        }
    }

    const token = generarToken(usr.nombre, usr.usuario);

    return {
        success: true,
        message: 'Inicio de sesión exitoso',
        token,
        usuario: {...usr}
    }
}


const usuarioService = { registrar, login }

export default usuarioService;