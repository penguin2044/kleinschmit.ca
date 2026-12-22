import './DataTable.css';

// Admin table. columns = [{ key, label, width }], rows = [{ id, ...values }]
// A column can have render: (row) => JSX for buttons, pills, thumbnails, etc.
function DataTable({ columns, rows }) {
    const template = columns.map((c) => c.width || '1fr').join(' ');
    return (
        <div className="data-table" role="table">
            <div className="data-row head" role="row" style={{ gridTemplateColumns: template }}>
                {columns.map((c) => <span key={c.key} role="columnheader">{c.label}</span>)}
            </div>
            {rows.map((row) => (
                <div key={row.id} className="data-row" role="row" style={{ gridTemplateColumns: template }}>
                    {columns.map((c) => <span key={c.key} role="cell">{c.render ? c.render(row) : row[c.key]}</span>)}
                </div>
            ))}
        </div>
    );
}
export default DataTable;
