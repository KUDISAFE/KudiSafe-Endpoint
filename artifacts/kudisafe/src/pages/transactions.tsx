import { useGetTransactions } from "@workspace/api-client-react";
import { ArrowDownLeft, ArrowUpRight, Search } from "lucide-react";

export function TransactionsPage() {
  const { data, isLoading } = useGetTransactions({ page: 1, limit: 50 });

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Transaction History</h1>
        <p className="text-muted-foreground mt-1">Complete record of your wallet activities.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-border/50 flex gap-4 bg-card/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Search reference..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-input border border-border focus:border-primary outline-none text-sm" />
          </div>
          <select className="px-4 py-2 rounded-lg bg-input border border-border focus:border-primary outline-none text-sm appearance-none">
            <option value="">All Types</option>
            <option value="deposit">Deposits</option>
            <option value="withdraw">Withdrawals</option>
          </select>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-card/50 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Reference</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground animate-pulse">Loading records...</td></tr>
              ) : data?.transactions.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No transactions found.</td></tr>
              ) : data?.transactions.map(tx => (
                <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'deposit' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <span className="font-medium capitalize text-white">{tx.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-muted-foreground text-xs">{tx.reference}</td>
                  <td className="px-6 py-4 text-muted-foreground">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      tx.status === 'completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                      tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {tx.status.toUpperCase()}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-right font-display font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-white'}`}>
                    {tx.type === 'deposit' ? '+' : '-'} {tx.amount.toLocaleString()} {tx.currency}
                    {tx.fee > 0 && <div className="text-[10px] text-muted-foreground font-sans font-normal mt-0.5">Fee: {tx.fee.toLocaleString()}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
