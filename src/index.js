import {app} from "./app.js"
import dotenv from "dotenv"
import connectDB from "./db/index.js"

dotenv.config({
    path: "./.env"
})

let PORT = process.env.PORT || 8001

// app.listen(PORT, ()=>{
//     console.log("Running on "+ PORT);
    
// })
//Above code was running on PORT 8000, thus making it impossible for connectDB()to use it 

connectDB()
.then(()=>{
    app.listen(PORT, ()=>{
        console.log("Server is running at PORT:" + PORT) ;
    })
})
.catch((err)=>{
    console.log("MongoDB connection ERROR", err);
})
// await connectDB();

// app.listen(PORT, () => {
//     console.log(`Server is running at ${PORT}`);
    
// })
