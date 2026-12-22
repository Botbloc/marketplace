import type { TableProps } from "../../types/Components";

/** Renders a compact table using the supplied row keys and column labels. */
const Table = <T extends { id: string | number },>({
  content,
  columns,
}: TableProps<T>) => {
  return (
    <table>
      <thead>
        <tr>
          {columns?.map((col) => (
            <th key={String(col.key)}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {content.map((item) => (
          <tr key={item.id}>
            {columns?.map((col) => (
              <td key={String(col.key)}>{String(item[col.key])}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
export default Table;
