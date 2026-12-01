import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from "../db.js"


const router = express.Router()

//To register a new user
router.post('/register', (req, res) => {
    const {username , password} = req.body

    //Encrypt the password
    const hashedPassword = bcrypt.hashSync(password, 8)


    //To save the new user and password into the db
    try{

        const insertUser = db.prepare(`INSERT INTO users (username , password) VALUES (? , ?)`)
        const result = insertUser.run(username , hashedPassword)
        console.log(result.lastInsertRowid)

        //Now that we have a user, I want to create a default todo for them

        const defaultTodo = `Hello!  Add your first Todo.`
        const insertTodo = db.prepare(`INSERT INTO todos (user_id , task) VALUES (? , ?)`)
        insertTodo.run(result.lastInsertRowid, defaultTodo)
        //Create a token for the already logged in user

        const token = jwt.sign({id: result.lastInsertRowid}, process.env.JWT_SECRET, {expiresIn: '15h'})
        res.json({ token })


    } catch (err) {
        console.log(err.message)
        res.sendStatus(503)
    }

    console.log(hashedPassword)
})

router.post('/login', (req, res) => {
    const {username , password} = req.body
    try{

        const getUser = db.prepare('SELECT * FROM users WHERE username = ? ')
        const user = getUser.get(username)

        //Check if user exist

        if (!user) {return res.status(404).send({message: "User not found!"}) }

        //check if password is correct 
        const passwordIsValid = bcrypt.compareSync(password, user.password)
        //If password does not match return out of the function and send a message Invalid credentials..
        if (!passwordIsValid) {return res.status(401).send({message: "Invalid credentials"})}

        //If everything looks good, if user exist and if the password is correct..
        console.log(user)
        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET, { expiresIn: '15h' })
        res.json({token})

    } catch (err) {
        console.log(err.message)
        res.sendStatus(503)
    } 

    
})


export default router

