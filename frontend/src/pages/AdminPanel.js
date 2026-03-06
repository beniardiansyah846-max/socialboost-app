import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Shield, Users, CheckCircle, Ban, Trash2, Coins } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function AdminPanel() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchUsers();
    fetchTasks();
    fetchStats();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/admin/users`, { withCredentials: true });
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`, { withCredentials: true });
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, { withCredentials: true });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleBanUser = async (userId) => {
    setLoading(true);
    try {
      await axios.post(`${API}/admin/users/${userId}/ban`, {}, { withCredentials: true });
      toast.success('User banned');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to ban user');
    } finally {
      setLoading(false);
    }
  };

  const handleUnbanUser = async (userId) => {
    setLoading(true);
    try {
      await axios.post(`${API}/admin/users/${userId}/unban`, {}, { withCredentials: true });
      toast.success('User unbanned');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to unban user');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustCoins = async (userId, amount) => {
    setLoading(true);
    try {
      await axios.post(`${API}/admin/users/${userId}/coins?amount=${amount}`, {}, { withCredentials: true });
      toast.success(`Coins adjusted by ${amount}`);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to adjust coins');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTask = async (taskId) => {
    setLoading(true);
    try {
      await axios.post(`${API}/admin/tasks/${taskId}/approve`, {}, { withCredentials: true });
      toast.success('Task approved');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to approve task');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setLoading(true);
    try {
      await axios.delete(`${API}/admin/tasks/${taskId}`, { withCredentials: true });
      toast.success('Task deleted');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !user.is_admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-xl text-zinc-400">Access Denied</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] pb-12" data-testid="admin-panel-page">
      <Navbar user={user} />
      
      <div className="max-w-7xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-red-400" />
            <h1 className="text-4xl font-bold" style={{fontFamily: 'Outfit'}}>
              Admin <span className="text-gradient">Panel</span>
            </h1>
          </div>
          <p className="text-zinc-400">Manage users, tasks, and platform statistics</p>
        </motion.div>

        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-2xl p-6"
              data-testid="admin-total-users-card"
            >
              <Users className="w-8 h-8 text-purple-400 mb-4" />
              <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
                {stats.total_users}
              </div>
              <div className="text-sm text-zinc-400">Total Users</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl p-6"
            >
              <CheckCircle className="w-8 h-8 text-green-400 mb-4" />
              <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
                {stats.total_tasks}
              </div>
              <div className="text-sm text-zinc-400">Total Tasks</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card rounded-2xl p-6"
            >
              <Coins className="w-8 h-8 text-yellow-400 mb-4" />
              <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
                {stats.total_completions}
              </div>
              <div className="text-sm text-zinc-400">Completions</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card rounded-2xl p-6"
            >
              <Shield className="w-8 h-8 text-pink-400 mb-4" />
              <div className="text-3xl font-bold mb-2" style={{fontFamily: 'Outfit'}}>
                {stats.total_promotions}
              </div>
              <div className="text-sm text-zinc-400">Promotions</div>
            </motion.div>
          </div>
        )}

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="bg-zinc-900/40 border border-white/5 mb-8">
            <TabsTrigger value="users" data-testid="admin-users-tab">Users</TabsTrigger>
            <TabsTrigger value="tasks" data-testid="admin-tasks-tab">Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-8"
            >
              <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>User Management</h2>
              
              <div className="space-y-4">
                {users.map((u) => (
                  <div
                    key={u.user_id}
                    className="p-4 bg-zinc-900/40 rounded-xl border border-white/5 flex items-center justify-between"
                    data-testid={`admin-user-${u.user_id}`}
                  >
                    <div className="flex items-center gap-4">
                      {u.picture ? (
                        <img src={u.picture} alt={u.name} className="w-12 h-12 rounded-full" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold flex items-center gap-2">
                          {u.name}
                          {u.is_admin && (
                            <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded-full">Admin</span>
                          )}
                          {u.is_banned && (
                            <span className="text-xs bg-zinc-500/20 text-zinc-400 px-2 py-1 rounded-full">Banned</span>
                          )}
                        </div>
                        <div className="text-sm text-zinc-500">{u.email}</div>
                        <div className="text-sm text-zinc-400 mt-1">
                          {u.coins} coins • {u.tasks_completed} tasks
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {u.is_banned ? (
                        <Button
                          size="sm"
                          onClick={() => handleUnbanUser(u.user_id)}
                          className="bg-green-500/20 text-green-300 hover:bg-green-500/30"
                          disabled={loading}
                          data-testid={`unban-user-${u.user_id}`}
                        >
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleBanUser(u.user_id)}
                          className="bg-red-500/20 text-red-300 hover:bg-red-500/30"
                          disabled={loading || u.is_admin}
                          data-testid={`ban-user-${u.user_id}`}
                        >
                          <Ban className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleAdjustCoins(u.user_id, 100)}
                        className="bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30"
                        disabled={loading}
                        data-testid={`add-coins-${u.user_id}`}
                      >
                        +100
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="tasks">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-8"
            >
              <h2 className="text-2xl font-bold mb-6" style={{fontFamily: 'Outfit'}}>Task Management</h2>
              
              <div className="space-y-4">
                {tasks.filter(t => t.status === 'pending').length === 0 ? (
                  <p className="text-center text-zinc-500 py-8">No pending tasks</p>
                ) : (
                  tasks.filter(t => t.status === 'pending').map((task) => (
                    <div
                      key={task.task_id}
                      className="p-4 bg-zinc-900/40 rounded-xl border border-white/5 flex items-center justify-between"
                      data-testid={`admin-task-${task.task_id}`}
                    >
                      <div>
                        <div className="font-semibold capitalize">
                          {task.action_type} on {task.platform}
                        </div>
                        <div className="text-sm text-zinc-400 truncate max-w-md">
                          {task.target_url}
                        </div>
                        <div className="text-sm text-zinc-500 mt-1">
                          {task.coin_reward} coins • {task.max_completions} completions
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApproveTask(task.task_id)}
                          className="bg-green-500/20 text-green-300 hover:bg-green-500/30"
                          disabled={loading}
                          data-testid={`approve-task-${task.task_id}`}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDeleteTask(task.task_id)}
                          className="bg-red-500/20 text-red-300 hover:bg-red-500/30"
                          disabled={loading}
                          data-testid={`delete-task-${task.task_id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default AdminPanel;