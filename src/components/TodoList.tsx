import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, Circle, Plus, Trash2, 
  Calendar, Clock, AlertCircle, Loader2
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, query, where, onSnapshot, 
  addDoc, updateDoc, deleteDoc, doc, serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { format, isPast, isToday, parseISO, isBefore, startOfToday } from 'date-fns';
import { TodoTask } from '../types';

export default function TodoList() {
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [newTask, setNewTask] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'todos'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TodoTask[];
      setTasks(tasksData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'todos');
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !auth.currentUser) return;

    setIsAdding(true);
    try {
      await addDoc(collection(db, 'todos'), {
        text: newTask.trim(),
        completed: false,
        deadline: deadline || null,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      setNewTask('');
      setDeadline('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'todos');
    } finally {
      setIsAdding(false);
    }
  };

  const toggleTask = async (task: TodoTask) => {
    try {
      await updateDoc(doc(db, 'todos', task.id), {
        completed: !task.completed
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `todos/${task.id}`);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'todos', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `todos/${id}`);
    }
  };

  const getDeadlineStatus = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = parseISO(dateStr);
    if (isToday(date)) return 'today';
    if (isBefore(date, startOfToday())) return 'overdue';
    return 'upcoming';
  };

  return (
    <div className="fb-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-stone-800 flex items-center gap-2">
          <CheckCircle2 className="w-6 h-6 text-brand-purple" />
          Family Tasks
        </h3>
        <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">
          {tasks.filter(t => !t.completed).length} Pending
        </span>
      </div>

      <form onSubmit={handleAddTask} className="space-y-3 mb-8">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple text-sm"
          />
          <button 
            type="submit"
            disabled={isAdding || !newTask.trim()}
            className="bg-brand-purple text-white p-3 rounded-lg hover:bg-purple-700 transition-all shadow-lg disabled:opacity-50"
          >
            {isAdding ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-stone-400" />
          <input 
            type="date" 
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="text-xs font-bold text-stone-500 bg-stone-50 border border-stone-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-brand-purple"
          />
          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Set Deadline</span>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          <div className="py-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-purple" /></div>
        ) : tasks.length === 0 ? (
          <div className="py-8 text-center text-stone-400 italic text-sm">No tasks yet. Add one above!</div>
        ) : (
          <AnimatePresence initial={false}>
            {tasks.map((task) => {
              const status = getDeadlineStatus(task.deadline);
              return (
                <motion.div 
                  key={task.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`group flex items-center justify-between p-3 rounded-xl border transition-all ${
                    task.completed ? 'bg-stone-50 border-stone-100 opacity-60' : 'bg-white border-stone-200 hover:border-brand-purple/30'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <button 
                      onClick={() => toggleTask(task)}
                      className={`transition-colors ${task.completed ? 'text-emerald-500' : 'text-stone-300 hover:text-brand-purple'}`}
                    >
                      {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </button>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${task.completed ? 'line-through text-stone-400' : 'text-stone-700'}`}>
                        {task.text}
                      </p>
                      {task.deadline && !task.completed && (
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className={`w-3 h-3 ${
                            status === 'overdue' ? 'text-red-500' : 
                            status === 'today' ? 'text-brand-orange' : 'text-stone-400'
                          }`} />
                          <span className={`text-[10px] font-bold uppercase tracking-tighter ${
                            status === 'overdue' ? 'text-red-500' : 
                            status === 'today' ? 'text-brand-orange' : 'text-stone-400'
                          }`}>
                            {status === 'overdue' ? 'Overdue: ' : status === 'today' ? 'Due Today: ' : 'Due: '}
                            {format(parseISO(task.deadline), 'MMM d, yyyy')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
