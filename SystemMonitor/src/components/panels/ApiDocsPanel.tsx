import { API_GROUPS } from '../../apiDocs';
import type { ServiceId, ServiceStatus } from '../../types';

export function ApiDocsPanel({
  statuses,
}: {
  statuses: Record<ServiceId, ServiceStatus>;
}) {
  return (
    <div className="api-docs">
      {API_GROUPS.map((group) => (
        <details key={group.service} className="api-group" open>
          <summary className="api-group__summary">
            <span className={`status-dot status-dot--${statuses[group.service]}`} />
            <span className="api-group__name">{group.name}</span>
            <span className="api-group__base">{group.baseUrl}</span>
          </summary>

          {group.endpoints.map((endpoint) => (
            <details key={endpoint.path} className="api-endpoint">
              <summary className="api-endpoint__summary">
                <span className="api-method api-method--get">{endpoint.method}</span>
                <span className="api-path">{endpoint.path}</span>
              </summary>

              <div className="api-endpoint__body">
                <p className="api-endpoint__desc">{endpoint.summary}</p>

                {endpoint.params && (
                  <table className="api-params">
                    <tbody>
                      {endpoint.params.map((param) => (
                        <tr key={param.name}>
                          <td className="api-params__name">
                            {param.name}
                            {param.required && <span className="api-params__required">*</span>}
                          </td>
                          <td className="api-params__type">{param.type}</td>
                          <td className="api-params__desc">{param.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <pre className="api-example">
                  <code>{endpoint.example}</code>
                </pre>
              </div>
            </details>
          ))}
        </details>
      ))}
    </div>
  );
}
