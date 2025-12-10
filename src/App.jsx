import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  DollarSign, 
  Calendar, 
  Tag,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Filter
} from 'lucide-react';

// --- Components ---

// 1. Stat Card Component
const StatCard = ({ title, amount, icon: Icon, type, trend }) => {
  const isPositive = type === 'income' || type === 'balance';
  const colorClass = type === 'income' ? 'text-emerald-500' : type === 'expense' ? 'text-rose-500' : 'text-blue-500';
  const bgClass = type === 'income' ? 'bg-emerald-500/10' : type === 'expense' ? 'bg-rose-500/10' : 'bg-blue-500/10';

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${bgClass}`}>
          <Icon className={`w-6 h-6 ${colorClass}`} />
        </div>
        {trend && (
          <span className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            {type === 'income' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownLeft className="w-3 h-3 mr-1" />}
            {trend}%
          </span>
        )}
      </div>
      <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-slate-800 dark:text-white">
        ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
};

// 2. Custom Donut Chart Component (Pure SVG)
const DonutChart = ({ data }) => {
  const size = 160;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  const total = data.reduce((acc, item) => acc + item.value, 0);
  
  // If no data, show empty state
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <PieChart className="w-12 h-12 mb-2 opacity-20" />
        <p className="text-sm">No expenses yet</p>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center h-64">
      <svg width={size} height={size} className="transform -rotate-90">
        {data.map((item, index) => {
          const percentage = (item.value / total);
          const dashArray = percentage * circumference;
          const offset = accumulatedOffset;
          accumulatedOffset -= dashArray; // Move backwards for next segment (SVG coordinate system)

          return (
            <circle
              key={index}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={item.color}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={`${dashArray} ${circumference}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-500 hover:opacity-80 cursor-pointer"
            />
          );
        })}
      </svg>
      {/* Center Text */}
      <div className="absolute flex flex-col items-center pointer-events-none">
        <span className="text-xs text-slate-400 font-medium">Expenses</span>
        <span className="text-lg font-bold text-slate-800 dark:text-white">${total.toLocaleString()}</span>
      </div>
    </div>
  );
};

// 3. Transaction Item Component
const TransactionItem = ({ transaction, onDelete }) => {
  const isIncome = transaction.type === 'income';

  return (
    <div className="group flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-900 transition-all mb-3">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-full ${isIncome ? 'bg-emerald-100 dark:bg-emerald-500/20' : 'bg-rose-100 dark:bg-rose-500/20'}`}>
          {isIncome ? (
            <ArrowUpRight className={`w-5 h-5 ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} />
          ) : (
            <ArrowDownLeft className={`w-5 h-5 ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} />
          )}
        </div>
        <div>
          <h4 className="font-semibold text-slate-800 dark:text-white">{transaction.title}</h4>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {new Date(transaction.date).toLocaleDateString()}</span>
            <span>•</span>
            <span className="capitalize">{transaction.category}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <span className={`font-bold ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-white'}`}>
          {isIncome ? '+' : '-'}${Number(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
        <button 
          onClick={() => onDelete(transaction.id)}
          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// 4. Add Transaction Modal
const AddTransactionModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = [
    'Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Health', 'Shopping', 'Salary', 'Investment', 'Freelance', 'Other'
  ];

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if(!formData.title || !formData.amount) return;
    
    onAdd({
      ...formData,
      amount: parseFloat(formData.amount),
      id: Date.now()
    });
    
    // Reset form slightly but keep date/type for convenience
    setFormData(prev => ({ ...prev, title: '', amount: '' }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">New Transaction</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData({...formData, type: 'income'})}
              className={`py-2 text-sm font-semibold rounded-lg transition-all ${formData.type === 'income' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              Income
            </button>
            <button
              type="button"
              onClick={() => setFormData({...formData, type: 'expense'})}
              className={`py-2 text-sm font-semibold rounded-lg transition-all ${formData.type === 'expense' ? 'bg-white dark:bg-slate-700 text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              Expense
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Grocery Shopping"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                autoFocus
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
              <select
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white appearance-none"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="date"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-500/30"
          >
            Add Transaction
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  // State
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('expenses_v1');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Freelance Project', amount: 1200, type: 'income', category: 'Freelance', date: '2023-10-24' },
      { id: 2, title: 'Grocery Run', amount: 85.50, type: 'expense', category: 'Food', date: '2023-10-25' },
      { id: 3, title: 'Netflix Subscription', amount: 15, type: 'expense', category: 'Entertainment', date: '2023-10-26' },
      { id: 4, title: 'Gas Bill', amount: 45, type: 'expense', category: 'Utilities', date: '2023-10-27' },
    ];
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all, income, expense

  // Persistence
  useEffect(() => {
    localStorage.setItem('expenses_v1', JSON.stringify(transactions));
  }, [transactions]);

  // Derived Statistics
  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    const balance = income - expense;
    return { income, expense, balance };
  }, [transactions]);

  // Chart Data Preparation
  const chartData = useMemo(() => {
    const expenseCategories = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
    });

    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1'];
    
    return Object.entries(expenseCategories)
      .map(([name, value], index) => ({
        name,
        value,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value); // Sort biggest expenses first
  }, [transactions]);

  // Filtered List
  const filteredTransactions = transactions
    .filter(t => filterType === 'all' ? true : t.type === filterType)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleDelete = (id) => {
    if(window.confirm('Delete this transaction?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleAdd = (newTx) => {
    setTransactions(prev => [newTx, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* Navbar */}
      <nav className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">SpendSmart</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add New</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        
        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard 
            title="Total Balance" 
            amount={stats.balance} 
            icon={Wallet} 
            type="balance" 
          />
          <StatCard 
            title="Total Income" 
            amount={stats.income} 
            icon={TrendingUp} 
            type="income" 
            trend={12} 
          />
          <StatCard 
            title="Total Expenses" 
            amount={stats.expense} 
            icon={TrendingDown} 
            type="expense" 
            trend={5} 
          />
        </div>

        {/* Dashboard Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Transactions List */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Filter Bar */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" />
                Recent Transactions
              </h2>
              <div className="flex bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                {['all', 'income', 'expense'].map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${filterType === type ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="space-y-3">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mb-3">
                    <Search className="w-6 h-6 text-slate-400" />
                  </div>
                  <h3 className="text-slate-900 dark:text-white font-medium">No transactions found</h3>
                  <p className="text-slate-500 text-sm">Try adjusting your filters or add a new one.</p>
                </div>
              ) : (
                filteredTransactions.map(t => (
                  <TransactionItem key={t.id} transaction={t} onDelete={handleDelete} />
                ))
              )}
            </div>
          </div>

          {/* Right Column: Visualization & Breakdown */}
          <div className="space-y-6">
            
            {/* Chart Card */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold mb-6">Spending Breakdown</h3>
              <DonutChart data={chartData} />
              
              <div className="mt-8 space-y-3">
                {chartData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-600 dark:text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-800 dark:text-white">
                      ${item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget/Alert Card (Static Demo) */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold">Monthly Budget</h3>
                  <p className="text-indigo-100 text-sm">Target: $2,500.00</p>
                </div>
                <div className="bg-white/20 p-2 rounded-lg">
                  <PieChart className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="w-full bg-black/20 rounded-full h-2 mb-2">
                <div 
                  className="bg-white rounded-full h-2 transition-all duration-1000" 
                  style={{ width: `${Math.min((stats.expense / 2500) * 100, 100)}%` }} 
                />
              </div>
              <p className="text-xs text-indigo-100 text-right">
                {Math.round((stats.expense / 2500) * 100)}% used
              </p>
            </div>

          </div>
        </div>
      </main>

      {/* Modals */}
      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAdd} 
      />

    </div>
  );
}