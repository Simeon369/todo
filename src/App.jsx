import React, { useState } from 'react';
import { Check, Edit2, Filter, Trash2 } from 'lucide-react';

// Redux Store Setup
const initialState = {
  tasks: [],
  filter: 'all' // all, done, notDone
};

// Action Types
const ADD_TASK = 'ADD_TASK';
const TOGGLE_TASK = 'TOGGLE_TASK';
const DELETE_TASK = 'DELETE_TASK';
const EDIT_TASK = 'EDIT_TASK';
const SET_FILTER = 'SET_FILTER';

// Action Creators
const addTask = (description) => ({
  type: ADD_TASK,
  payload: {
    id: Date.now(),
    description,
    isDone: false
  }
});

const toggleTask = (id) => ({
  type: TOGGLE_TASK,
  payload: id
});

const deleteTask = (id) => ({
  type: DELETE_TASK,
  payload: id
});

const editTask = (id, description) => ({
  type: EDIT_TASK,
  payload: { id, description }
});

const setFilter = (filter) => ({
  type: SET_FILTER,
  payload: filter
});

// Reducer
const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TASK:
      return {
        ...state,
        tasks: [...state.tasks, action.payload]
      };
    case TOGGLE_TASK:
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload
            ? { ...task, isDone: !task.isDone }
            : task
        )
      };
    case DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload)
      };
    case EDIT_TASK:
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, description: action.payload.description }
            : task
        )
      };
    case SET_FILTER:
      return {
        ...state,
        filter: action.payload
      };
    default:
      return state;
  }
};

// Simple Redux Store Implementation
const createStore = (reducer) => {
  let state = reducer(undefined, {});
  let listeners = [];

  return {
    getState: () => state,
    dispatch: (action) => {
      state = reducer(state, action);
      listeners.forEach(listener => listener());
    },
    subscribe: (listener) => {
      listeners.push(listener);
      return () => {
        listeners = listeners.filter(l => l !== listener);
      };
    }
  };
};

const store = createStore(todoReducer);

// Task Component
const Task = ({ task, onToggle, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.description);

  const handleEdit = () => {
    if (editText.trim()) {
      onEdit(task.id, editText.trim());
      setIsEditing(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleEdit();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-3 transition-all hover:shadow-md border border-gray-100">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onToggle(task.id)}
          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            task.isDone
              ? 'bg-green-500 border-green-500'
              : 'border-gray-300 hover:border-green-500'
          }`}
        >
          {task.isDone && <Check className="w-4 h-4 text-white" />}
        </button>

        {isEditing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleEdit}
            onKeyPress={handleKeyPress}
            className="flex-1 px-3 py-1 border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        ) : (
          <span
            className={`flex-1 ${
              task.isDone
                ? 'text-gray-400 line-through'
                : 'text-gray-800'
            }`}
          >
            {task.description}
          </span>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit task"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// AddTask Component
const AddTask = ({ onAdd }) => {
  const [taskText, setTaskText] = useState('');

  const handleSubmit = () => {
    if (taskText.trim()) {
      onAdd(taskText.trim());
      setTaskText('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="mb-6">
      <div className="flex gap-3">
        <input
          type="text"
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add a new task..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleSubmit}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Add Task
        </button>
      </div>
    </div>
  );
};

// ListTask Component
const ListTask = ({ tasks, filter, onToggle, onDelete, onEdit, onFilterChange }) => {
  const filteredTasks = tasks.filter(task => {
    if (filter === 'done') return task.isDone;
    if (filter === 'notDone') return !task.isDone;
    return true;
  });

  const taskStats = {
    total: tasks.length,
    done: tasks.filter(t => t.isDone).length,
    notDone: tasks.filter(t => !t.isDone).length
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => onFilterChange('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({taskStats.total})
          </button>
          <button
            onClick={() => onFilterChange('notDone')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'notDone'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Active ({taskStats.notDone})
          </button>
          <button
            onClick={() => onFilterChange('done')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'done'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Completed ({taskStats.done})
          </button>
        </div>
      </div>

      <div>
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg">No tasks found</p>
            <p className="text-sm">
              {filter === 'all'
                ? 'Add a new task to get started'
                : `No ${filter === 'done' ? 'completed' : 'active'} tasks`}
            </p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <Task
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [state, setState] = useState(store.getState());

  React.useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState(store.getState());
    });
    return unsubscribe;
  }, []);

  const handleAddTask = (description) => {
    store.dispatch(addTask(description));
  };

  const handleToggleTask = (id) => {
    store.dispatch(toggleTask(id));
  };

  const handleDeleteTask = (id) => {
    store.dispatch(deleteTask(id));
  };

  const handleEditTask = (id, description) => {
    store.dispatch(editTask(id, description));
  };

  const handleFilterChange = (filter) => {
    store.dispatch(setFilter(filter));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
            ToDo List
          </h1>
          <p className="text-gray-500 text-center mb-8">
            Manage your tasks efficiently with Redux
          </p>

          <AddTask onAdd={handleAddTask} />

          <ListTask
            tasks={state.tasks}
            filter={state.filter}
            onToggle={handleToggleTask}
            onDelete={handleDeleteTask}
            onEdit={handleEditTask}
            onFilterChange={handleFilterChange}
          />
        </div>
      </div>
    </div>
  );
}