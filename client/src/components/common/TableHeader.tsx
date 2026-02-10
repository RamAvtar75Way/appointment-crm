import { TableCell, TableHead, TableRow } from "@mui/material";

export type TableHeaderCell = {
    id: string;
    label: string;
    align?: "left" | "center" | "right";
    width?: string | number;
};

type TableHeaderProps = {
    headers: (TableHeaderCell | string)[];
};

export const TableHeader = ({ headers }: TableHeaderProps) => {
    return (
        <TableHead>
            <TableRow>
                {headers.map((header, index) => {
                    if (typeof header === "string") {
                        return <TableCell key={index}>{header}</TableCell>;
                    }
                    return (
                        <TableCell
                            key={header.id}
                            align={header.align || "left"}
                            width={header.width}
                        >
                            {header.label}
                        </TableCell>
                    );
                })}
            </TableRow>
        </TableHead>
    );
};
