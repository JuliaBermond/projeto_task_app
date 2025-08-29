import {Tasks} from '../models/task.js'; 

export const createTask = async (req, res) => {

    const task = new Tasks({
        ...req.body, 
        owner: req.user._id 
    })
    try {
        await task.save()
        res.status(201).send(task)
    } catch (error) {
        res.status(400).send(error)
    }
}


export const getTask = async (req, res) => {

    const _id = req.params.id.trim()

    try {
        const task = await Tasks.findOne({ _id, owner: req.user._id }) 

        if (!task) {
            return res.status(404).send()
        }
        
        res.send(task)

    } catch (error) {
        res.status(500).send(error)
    }
}

export const updateTask = async (req, res) => {

    const updates = Object.keys(req.body);
    const allowedUpdates = ['description', 'completed'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Campos inválidos na atualização.' });
    }

    try {
        const task = await Tasks.findOne({ _id: req.params.id, owner: req.user._id }) 

        if (!task) {
            return res.status(404).send({ error: 'Tarefa não encontrada.' });
        }

        updates.forEach(update => {
            task[update] = req.body[update];
        });

        await task.save();

        res.send(task);

    } catch (error) {
        res.status(400).send(error);
    }
};


export const deleteTask = async (req, res) => {
    try {
        const task = await Tasks.findByIdAndDelete( {_id: req.params.id, owner: req.user._id}) 

        if (!task) {
            return res.status(404).send()
        }
        res.send(task)
    } catch (error) {
        res.status(500).send(error)
    }
}


export const readTasks = async (req, res) => {
    const match = {}; 

    
    if (req.query.completed) { 

        match.completed = req.query.completed === 'true';
        
    }

    try {
        
        const tasks = await Tasks.find({
            owner: req.user._id,
            ...match
            
        }).limit(100).skip(0).sort({ createdAt: -1 })

        if (!tasks) {
            return res.status(404).send('Nenhuma tarefa encontrada.');
        }

        res.status(200).send(tasks);
    } catch (error) {
        res.status(500).send(error);
    }
};
