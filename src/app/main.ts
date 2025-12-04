import { InMemoryUserRepository } from "../infra/InMemoryUserRepository";
import { InMemoryTodoRepository } from "../infra/InMemoryTodoRepository";
import { SimpleScheduler } from "../infra/SimpleScheduler";
import { TodoService } from "../core/TodoService";
import express, { Request, Response } from "express";

async function bootstrap() {
  // Wire up dependencies
  const userRepo = new InMemoryUserRepository();
  const todoRepo = new InMemoryTodoRepository();
  const scheduler = new SimpleScheduler();
  const todoService = new TodoService(todoRepo, userRepo);
  console.log("Initialization: Dependencies wired.");

  scheduler.scheduleRecurring("reminder-check", 10000, async () => {
    await todoService.processReminders();
  });
  console.log("Initialization: Scheduler started.");

  const app = express()

  app.use(express.json())

  /**USER */
  app.post("/users", async (req: Request, res: Response) => {
    try {
      const { name, email } = req.body;

      if(!name || !email){
        return res.status(400).json({message: "Name and email are required"})
      }

      const user = await userRepo.create({name, email});
      return res.status(201).json(user);

    } catch (error: any) {
      return res.status(500).json({error: error.message});
    }
  })

  app.get("/users/:id", async (req: Request, res: Response) => {
    const user = await userRepo.findById(req.params.id);
    if(!user){
      return res.status(404).json({message: "User not found."})
    }

    return res.status(200).json(user);
  })

  /**TODO */
  app.post("/todos", async(req: Request, res: Response) => {
    try {
      const todo = await todoService.createTodo(req.body);

      return res.status(201).json(todo);

    } catch (error: any) {
      if (error.message.includes("required") || error.message.includes("User not found")) {
        return res.status(400).json({ error: error.message });
      } else {
        return res.status(500).json({ error: error.message });
      }
    }
  })

  app.get("/todos", async (req: Request, res: Response) => {
    const userId = req.query.userId as string;
    
    if (!userId) {
      return res.status(400).json({ error: "Query param 'userId' is required" });
    }

    const todos = await todoService.getTodosByUser(userId);
    return res.json(todos);
  });

  app.patch("/todos/:id/complete", async (req: Request, res: Response) => {
    try {
      const todo = await todoService.completeTodo(req.params.id);
      return res.json(todo);

    } catch (error: any) {
      if (error.message === "Todo not found") {
        return res.status(404).json({ error: error.message });
      } else {
        return res.status(500).json({ error: error.message });
      }
    }
  });

  app.get("/todos/:id", async (req: Request, res: Response) => {
    try {
      const todo = await todoService.getTodoById(req.params.id);
      return res.json(todo);
    } catch (e: any) {
      return res.status(404).json({ error: e.message });
    }
  });

  app.put("/todos/:id", async (req: Request, res: Response) => {
    try {
      const todo = await todoService.updateTodoDetails(req.params.id, req.body);
      return res.json(todo);
    } catch (e: any) {
      const status = e.message === "Todo not found" ? 404 : 400;
      return res.status(status).json({ error: e.message });
    }
  });

  app.get("/users/:userId/todos", async (req: Request, res: Response) => {
    const todos = await todoService.getTodosByUser(req.params.userId);
    return res.json(todos);
  });

  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`\n Server running at http://localhost:${PORT}`);
    console.log("READY to accept requests!\n");
  });
}

bootstrap().catch(console.error);
