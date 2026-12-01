import express from 'express'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/authRoutes.js'
import todoRoutes from './routes/todoRoutes.js'
import authMiddleWare from './Middleware/authMiddleware.js'

const app = express ()
const PORT = process.env.PORT || 5000

//Get file path from the URL of the current module
const __filename = fileURLToPath(import.meta.url)
//Get the directory name  from the file path
const __dirname = dirname(__filename)


//Middleware
app.use(express.json())

//serve the HTML file from the /public directory
//Tell express to serve all files from the public folder as ststic files / assets.
console.log('working')
app.use(express.static(path.join(__dirname, '../public')))

//For serving up the HTML file fromthe /public directory.
app.get('/', (req, res) => {
    console.log('You got here')
    res.sendFile(path.join(__dirname, 'public', 'index.html'))

})


//Routes
app.use('/auth',  authRoutes)
app.use('/todos', authMiddleWare,  todoRoutes)


app.listen(PORT, () => {
    console.log(`server as started on port: ${PORT}`)
})

