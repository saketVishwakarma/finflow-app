import React, { useState, useEffect } from 'react';
import { Users, UserPlus, ArrowRight, CheckCircle2, Copy } from 'lucide-react';
import api from '../services/api';

export default function SplitwiseTab({ user }) {
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [groupDetails, setGroupDetails] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [membersList, setMembersList] = useState([{ name: '', phone: '' }]);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');

  const loadGroups = async () => {
    try {
      const res = await api.get('/groups');
      setGroups(res.data);
      if (res.data.length > 0 && !activeGroup) {
        selectGroup(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectGroup = async (groupId) => {
    setActiveGroup(groupId);
    try {
      const res = await api.get(`/groups/${groupId}/details`);
      setGroupDetails(res.data);
      if (res.data.group.members.length > 0) {
        setPaidBy(res.data.group.members[0].phone);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/groups', {
        name: groupName,
        members: membersList.filter(m => m.phone.trim() !== '')
      });
      setGroupName('');
      setMembersList([{ name: '', phone: '' }]);
      setShowCreateModal(false);
      loadGroups();
      selectGroup(res.data._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create group');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseTitle || !expenseAmount) return;
    try {
      await api.post(`/groups/${activeGroup}/expenses`, {
        title: expenseTitle,
        totalAmount: parseFloat(expenseAmount),
        paidByPhone: paidBy,
        splitType: 'equal'
      });
      setExpenseTitle('');
      setExpenseAmount('');
      selectGroup(activeGroup);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const copyInviteLink = (inviteCode) => {
    const inviteUrl = `${window.location.origin}/join/${inviteCode}`;
    navigator.clipboard.writeText(inviteUrl);
    alert('Copied invite link: ' + inviteUrl);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Splitwise Shared Groups
          </h2>
          <p className="text-xs text-slate-400">Multi-tenant group expense sharing with debt simplification</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <UserPlus className="w-4 h-4" /> Create New Group
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {groups.map(g => (
          <button
            key={g._id}
            onClick={() => selectGroup(g._id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
              activeGroup === g._id 
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      {groupDetails && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Invite Members via Link</span>
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800">
                <span className="text-xs text-indigo-300 font-mono">code: {groupDetails.group.inviteCode}</span>
                <button onClick={() => copyInviteLink(groupDetails.group.inviteCode)} className="p-1 hover:text-indigo-400 text-slate-400">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Final 1-Time Settlements
              </h3>
              {groupDetails.settlements.length === 0 ? (
                <p className="text-xs text-slate-500">All balances are completely settled!</p>
              ) : (
                <div className="space-y-2">
                  {groupDetails.settlements.map((s, idx) => (
                    <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-rose-300">{s.fromName}</span>
                        <span className="text-slate-400"> pays </span>
                        <span className="font-semibold text-emerald-300">{s.toName}</span>
                      </div>
                      <div className="font-bold text-slate-100">₹{s.amount}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <h3 className="text-sm font-semibold mb-3">Add Bill to Group</h3>
              <form onSubmit={handleAddExpense} className="space-y-3">
                <input
                  type="text"
                  placeholder="Expense description (e.g. Dinner, Fuel)"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 outline-none"
                  required
                />
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 outline-none"
                  required
                />
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Paid By</label>
                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200 outline-none"
                  >
                    {groupDetails.group.members.map(m => (
                      <option key={m.phone} value={m.phone}>{m.name} ({m.phone})</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-colors">
                  Split Equally
                </button>
              </form>
            </div>
          </div>

          <div className="md:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold mb-2">Group Expenses Ledger</h3>
            {groupDetails.expenses.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No expenses recorded yet in this group.</p>
            ) : (
              groupDetails.expenses.map(exp => (
                <div key={exp._id} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{exp.title}</div>
                    <div className="text-xs text-slate-400">
                      Paid by <span className="text-indigo-300 font-semibold">{exp.paidByName}</span> • {exp.date}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-100">₹{exp.totalAmount}</div>
                    <div className="text-[10px] text-slate-400">₹{(exp.totalAmount / exp.splits.length).toFixed(1)} / person</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold">Create Split Group</h3>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <input
                type="text"
                placeholder="Group Name (e.g. Goa Trip, Flat Rent)"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 outline-none"
                required
              />
              <div className="space-y-2">
                <label className="text-xs text-slate-400 block">Add Members (Phone Number)</label>
                {membersList.map((m, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Name"
                      value={m.name}
                      onChange={(e) => {
                        const copy = [...membersList];
                        copy[idx].name = e.target.value;
                        setMembersList(copy);
                      }}
                      className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-100 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Phone (e.g. 9876543210)"
                      value={m.phone}
                      onChange={(e) => {
                        const copy = [...membersList];
                        copy[idx].phone = e.target.value;
                        setMembersList(copy);
                      }}
                      className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-100 outline-none"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setMembersList([...membersList, { name: '', phone: '' }])}
                  className="text-xs text-indigo-400 hover:underline"
                >
                  + Add another member
                </button>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
