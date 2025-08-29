import express from 'express';

import routes from './routes.js';
import {connectDB} from './db/mongooseDBConnection.js';

const app = express();

connectDB();

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(routes);

export default app; 

