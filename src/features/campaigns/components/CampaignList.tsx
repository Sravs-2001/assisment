import React, { useMemo, useState, useEffect } from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  getPaginationRowModel, 
  getSortedRowModel,
  flexRender,
  getFilteredRowModel
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { Search, Loader2, ArrowUpDown, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { format } from 'date-fns';

import { useCampaignContext } from '../../../store/CampaignContext';
import type { Campaign, CampaignStatus } from '../types';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card } from '../../../components/ui/Card';
import { useDebounce } from '../../../hooks/useDebounce';
import { cn } from '../../../utils/tw';

export const CampaignList: React.FC = () => {
  const { campaigns, loading, error, filters, setFilters, updateStatusOptimistic, refresh } = useCampaignContext();
  
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchTerm, 500);
  
  useEffect(() => {
    setFilters({ ...filters, search: debouncedSearch });
  }, [debouncedSearch]); // eslint-disable-line

  const [rowSelection, setRowSelection] = useState({});
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleBulkStatus = async (status: Campaign['status']) => {
    const ids = Object.keys(rowSelection);
    if (!ids.length) return;
    try {
      setIsUpdatingStatus(true);
      await updateStatusOptimistic(ids, status);
      setRowSelection({});
    } catch (e: any) {
      console.warn(`Update failed: ${e.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }: any) => (
        <input
          type="checkbox"
          className="rounded border-slate-400 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 text-primary-500 focus:ring-primary-500/50"
          {...{
            checked: table.getIsAllRowsSelected(),
            indeterminate: table.getIsSomeRowsSelected(),
            onChange: table.getToggleAllRowsSelectedHandler(),
          }}
        />
      ),
      cell: ({ row }: any) => (
        <input
          type="checkbox"
          className="rounded border-slate-400 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 text-primary-500 focus:ring-primary-500/50"
          {...{
            checked: row.getIsSelected(),
            disabled: !row.getCanSelect(),
            indeterminate: row.getIsSomeSelected(),
            onChange: row.getToggleSelectedHandler(),
          }}
        />
      ),
    },
    {
      accessorKey: 'name',
      header: 'Campaign Name',
      cell: (info: any) => (
        <Link to={`/campaigns/${info.row.original.id}`} className="font-medium text-slate-800 dark:text-slate-200 hover:text-primary-400 transition-colors">
          {info.getValue()}
        </Link>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info: any) => {
        const status = info.getValue() as CampaignStatus;
        const variants: Record<string, any> = {
          active: 'success',
          paused: 'warning',
          draft: 'default',
          completed: 'info'
        };
        return <Badge variant={variants[status]}>{status.toUpperCase()}</Badge>;
      }
    },
    {
      accessorKey: 'budget',
      header: 'Budget',
      cell: (info: any) => `$${info.getValue().toLocaleString()}`
    },
    {
      accessorKey: 'spent',
      header: 'Spent',
      cell: (info: any) => `$${info.getValue().toLocaleString()}`
    },
    {
      accessorKey: 'startDate',
      header: 'Creation',
      cell: (info: any) => format(new Date(info.getValue()), 'MMM d, yyyy')
    }
  ], []);

  const table = useReactTable({
    data: campaigns,
    columns,
    state: { rowSelection },
    getRowId: (row) => row.id,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (loading && !campaigns.length) return <div className="p-8 flex items-center justify-center text-slate-600 dark:text-slate-400"><Loader2 className="animate-spin mr-2" /> Loading campaigns...</div>;
  if (error && !campaigns.length) return <div className="p-8 text-red-400 text-center">Failed to load: {error} <Button variant="ghost" onClick={refresh}>Retry</Button></div>;

  return (
    <Card className="w-full h-full flex flex-col space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Campaigns</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Manage your marketing initiatives</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 dark:text-slate-400" />
            <Input 
              placeholder="Search campaigns..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="pl-9"
            />
          </div>
          
          <select 
            className="h-10 rounded-md border border-slate-400 dark:border-slate-700 bg-slate-200/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-primary-500 w-32"
            value={filters.status?.join(',') || ''}
            onChange={(e) => {
              const val = e.target.value;
              setFilters({ ...filters, status: val ? [val as CampaignStatus] : [] });
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="draft">Draft</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {Object.keys(rowSelection).length > 0 && (
        <div className="glass p-3 rounded-lg flex items-center justify-between border-primary-500/30">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {Object.keys(rowSelection).length} selected
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => handleBulkStatus('active')} isLoading={isUpdatingStatus}>
              <Play className="w-4 h-4 mr-1" /> Activate
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleBulkStatus('paused')} isLoading={isUpdatingStatus}>
              <Pause className="w-4 h-4 mr-1" /> Pause
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="border border-slate-300/50 dark:border-slate-700/50 rounded-xl overflow-hidden glass">
        <table className="w-full text-sm text-left opacity-95">
          <thead className="text-xs text-slate-600 dark:text-slate-400 bg-slate-200/80 dark:bg-slate-800/80 border-b border-slate-300/50 dark:border-slate-700/50 uppercase">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="px-4 py-3 font-semibold cursor-pointer select-none" onClick={header.column.getToggleSortingHandler()}>
                    <div className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ArrowUpDown className="w-3 h-3 ml-1 opacity-100" />,
                        desc: <ArrowUpDown className="w-3 h-3 ml-1 opacity-100 rotate-180" />,
                      }[header.column.getIsSorted() as string] ?? (header.column.getCanSort() ? <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" /> : null)}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length > 0 ? table.getRowModel().rows.map(row => (
              <tr key={row.id} className={cn("border-b border-slate-300/50 dark:border-slate-800/50 hover:bg-slate-200/80 dark:hover:bg-slate-800/30 transition-colors", row.getIsSelected() && "bg-primary-900/10")}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-3 font-medium">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            )) : (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 text-slate-500 dark:text-slate-500">
                  No campaigns found matching criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-auto">
        <span className="text-xs text-slate-500 dark:text-slate-500">
          Showing {table.getRowModel().rows.length} campaigns
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
