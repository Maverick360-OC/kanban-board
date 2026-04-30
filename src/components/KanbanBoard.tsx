'use client';

import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Task, ColumnId, COLUMNS } from '@/types/kanban';
import { getTasks, saveTasks } from '@/lib/storage';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import EditTaskForm from './EditTaskForm';
import { Plus } from 'lucide-react';

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<ColumnId>('backlog');

  useEffect(() => {
    setTasks(getTasks());
  }, []);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    const overColumn = COLUMNS.find((c) => c.id === overId);
    
    if (overColumn && activeTask.columnId !== overColumn.id) {
      setTasks((tasks) =>
        tasks.map((t) =>
          t.id === activeId
            ? { ...t, columnId: overColumn.id, updatedAt: new Date().toISOString() }
            : t
        )
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    const overTask = tasks.find((t) => t.id === overId);
    
    if (overTask && activeTask.columnId === overTask.columnId) {
      const columnTasks = tasks.filter((t) => t.columnId === activeTask.columnId);
      const oldIndex = columnTasks.findIndex((t) => t.id === activeId);
      const newIndex = columnTasks.findIndex((t) => t.id === overId);

      if (oldIndex !== newIndex) {
        const newColumnTasks = [...columnTasks];
        const [movedTask] = newColumnTasks.splice(oldIndex, 1);
        newColumnTasks.splice(newIndex, 0, movedTask);

        setTasks((tasks) =>
          tasks
            .filter((t) => t.columnId !== activeTask.columnId)
            .concat(newColumnTasks.map((t) => ({ ...t, updatedAt: new Date().toISOString() })))
        );
      }
    }
  };

  const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.5',
        },
      },
    }),
  };

  const handleAddTask = (task: Task) => {
    setTasks([...tasks, task]);
    setIsFormOpen(false);
  };

  const handleEditTask = (updatedTask: Task) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
    setEditingTask(null);
  };

  const getColumnTasks = (columnId: ColumnId) => {
    return tasks.filter((t) => t.columnId === columnId);
  };

  const getColumnColor = (columnId: ColumnId) => {
    switch (columnId) {
      case 'backlog': return 'bg-gray-100 border-gray-300';
      case 'planned': return 'bg-blue-50 border-blue-200';
      case 'in-progress': return 'bg-yellow-50 border-yellow-200';
      case 'blocked': return 'bg-red-50 border-red-200';
      case 'review': return 'bg-purple-50 border-purple-200';
      case 'done': return 'bg-green-50 border-green-200';
    }
  };

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
          <p className="text-sm text-gray-600">Single source of truth for all work</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex gap-4 p-6 h-full min-w-max">
            {COLUMNS.map((column) => (
              <div
                key={column.id}
                className={`w-80 flex-shrink-0 rounded-lg border-2 ${getColumnColor(column.id)} flex flex-col`}
              >
                <div className="p-4 border-b border-gray-200/50">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-gray-800">{column.title}</h2>
                    <span className="text-sm text-gray-500 bg-white/50 px-2 py-0.5 rounded-full">
                      {getColumnTasks(column.id).length}
                    </span>
                  </div>
                </div>
                <SortableContext
                  items={getColumnTasks(column.id).map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[100px]">
                    {getColumnTasks(column.id).map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={setEditingTask}
                      />
                    ))}
                  </div>
                </SortableContext>
                <div className="p-3 border-t border-gray-200/50">
                  <button
                    onClick={() => {
                      setSelectedColumn(column.id);
                      setIsFormOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-white/50 py-2 rounded-md transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add task
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <DragOverlay dropAnimation={dropAnimation}>
          {activeTask ? (
            <div className="opacity-90 rotate-2">
              <TaskCard task={activeTask} onEdit={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {isFormOpen && (
        <TaskForm
          onSubmit={handleAddTask}
          onCancel={() => setIsFormOpen(false)}
          initialColumn={selectedColumn}
        />
      )}

      {editingTask && (
        <EditTaskForm
          task={editingTask}
          onSubmit={handleEditTask}
          onCancel={() => setEditingTask(null)}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
