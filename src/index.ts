import connectDB from "./db/index.ts";

connectDB();

/*
const app = express();

// function connectDB(){}
(async () => {
  try {
    await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
    app.on("error", (error) => {
      console.log("Error: ", error);
      
      throw error;
    });
    
    app.listen(process.env.PORT, () => {
        console.log(`App is listening on port ${process.env.PORT}`);
    });
} catch (error) {
    console.error("ERROR connecting DB: ", error);
}
})();

*/
