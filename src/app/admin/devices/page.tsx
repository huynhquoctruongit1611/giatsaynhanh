'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { authApi, type LoginSession } from '@/services/api/auth.api';
import { extractError } from '@/services/api/client';
import { cn } from '@/lib/utils';

const METHOD_LABEL: Record<LoginSession['method'], string> = {
  PASSWORD: 'Email + mật khẩu',
  POS: 'Chọn cửa hàng trên POS',
  SWITCH: 'Đổi tiệm',
  LEGACY: 'Đăng nhập từ trước',
};

const STATUS: Record<LoginSession['status'], { label: string; className: string }> = {
  ACTIVE: { label: 'Đang đăng nhập', className: 'text-emerald-600' },
  EXPIRED: { label: 'Hết hạn', className: 'text-muted-foreground' },
  LOGGED_OUT: { label: 'Đã đăng xuất', className: 'text-muted-foreground' },
  REVOKED: { label: 'Bị đăng xuất từ xa', className: 'text-rose-600' },
};

const formatTime = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function DevicesPage() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['auth', 'sessions'], queryFn: authApi.sessions });
  const revoke = useMutation({
    mutationFn: authApi.revokeSession,
    onSuccess: () => {
      toast.success('Đã đăng xuất thiết bị');
      qc.invalidateQueries({ queryKey: ['auth', 'sessions'] });
    },
    onError: (err) => toast.error(extractError(err).message),
  });

  const handleRevoke = (s: LoginSession) => {
    if (window.confirm(`Đăng xuất "${s.deviceName}" khỏi tài khoản ${s.userName}?`)) {
      revoke.mutate(s.id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thiết bị đăng nhập"
        description="Các máy đã dùng tài khoản của tiệm này trong 60 ngày gần đây"
      />
      <Card className="p-4">
        {query.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <EmptyState title="Không tải được danh sách" description={extractError(query.error).message} />
        ) : !query.data?.length ? (
          <EmptyState title="Chưa có thiết bị nào" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Thiết bị</TableHead>
                <TableHead>Tài khoản</TableHead>
                <TableHead>Đăng nhập</TableHead>
                <TableHead>Dùng gần nhất</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="text-sm font-medium">
                      {s.deviceName}
                      {s.isCurrent && <span className="text-primary"> (máy này)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {[s.ip && `IP ${s.ip}`, s.appVersion && `App ${s.appVersion}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">
                      {s.userName} ({s.role === 'ADMIN' ? 'Quản lý' : 'Nhân viên'})
                    </p>
                    <p className="text-xs text-muted-foreground">{s.userEmail}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    <p className="whitespace-nowrap">{formatTime(s.createdAt)}</p>
                    <p className="text-xs text-muted-foreground">{METHOD_LABEL[s.method]}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{formatTime(s.lastSeenAt)}</TableCell>
                  <TableCell
                    className={cn('whitespace-nowrap text-sm font-medium', STATUS[s.status].className)}
                  >
                    {STATUS[s.status].label}
                  </TableCell>
                  <TableCell className="text-right">
                    {s.status === 'ACTIVE' && !s.isCurrent && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={revoke.isPending}
                        onClick={() => handleRevoke(s)}
                      >
                        Đăng xuất
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
