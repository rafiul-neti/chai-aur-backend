import app from "./app";
import config from "./config/index";
import connectDB from "./db/index";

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
// IIFE (Immidiately Invoked Function Expression)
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
