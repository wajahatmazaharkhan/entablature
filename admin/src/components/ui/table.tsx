import * as React from 'react';

import MuiTable from '@mui/material/Table';
import MuiTableBody from '@mui/material/TableBody';
import MuiTableCell from '@mui/material/TableCell';
import MuiTableContainer from '@mui/material/TableContainer';
import MuiTableFooter from '@mui/material/TableFooter';
import MuiTableHead from '@mui/material/TableHead';
import MuiTableRow from '@mui/material/TableRow';

import { cn } from '@/lib/utils';

function Table({ className, ...props }: React.ComponentProps<'table'>) {
    return (
        <MuiTableContainer
            data-slot="table-container"
            className="relative w-full overflow-x-auto"
        >
            <MuiTable
                data-slot="table"
                className={cn(className)}
                {...(props as React.ComponentProps<typeof MuiTable>)}
            />
        </MuiTableContainer>
    );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
    return (
        <MuiTableHead
            data-slot="table-header"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableHead>)}
        />
    );
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
    return (
        <MuiTableBody
            data-slot="table-body"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableBody>)}
        />
    );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
    return (
        <MuiTableFooter
            data-slot="table-footer"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableFooter>)}
        />
    );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
    return (
        <MuiTableRow
            data-slot="table-row"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableRow>)}
        />
    );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
    return (
        <MuiTableCell
            data-slot="table-head"
            component="th"
            scope="col"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableCell>)}
        />
    );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
    return (
        <MuiTableCell
            data-slot="table-cell"
            className={cn(className)}
            {...(props as React.ComponentProps<typeof MuiTableCell>)}
        />
    );
}

function TableCaption({
    className,
    ...props
}: React.ComponentProps<'caption'>) {
    return (
        <caption
            data-slot="table-caption"
            className={className}
            style={{
                captionSide: 'bottom',
                fontSize: '0.8125rem',
                color: '#64748b',
                padding: '8px 4px',
            }}
            {...props}
        />
    );
}

export {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
    TableCaption,
};
