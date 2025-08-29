import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Conectado ao MongoDB.');
  } catch (err) {
    console.error('Erro na conexão:', err);
    process.exit(1); // encerra o processo se não conectar
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('Conexão encerrada.');
  } catch (err) {
    console.error('Erro ao encerrar a conexão:', err);
  }
};