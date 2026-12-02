import app from "./app.ts";
import config from "./config/index.ts";
import connectDB from "./db/index.ts";

connectDB()
  .then(() => {
    app.listen(config.port || 5000, () => {
      console.log(`Server is running at port ${config.port}`);
    });
  })
  .catch((err) => {
    console.log(`Mongo DB connection failed!!!`, err);
  });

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
