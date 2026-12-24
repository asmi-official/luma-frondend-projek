import { ENDPOINT_GROUPS, type Endpoint } from './endpoints'

const METHOD_COLORS: Record<Endpoint['method'], string> = {
  GET: 'bg-[#e7f4ec] text-[#149042]',
  POST: 'bg-[#edeffb] text-[#4e5bd6]',
  PUT: 'bg-[#fff4e8] text-[#a65e00]',
  PATCH: 'bg-[#fff4e8] text-[#a65e00]',
  DELETE: 'bg-[#fdedef] text-[#c83e50]',
}

export default function EndpointList() {
  return ENDPOINT_GROUPS.map(({ title, note, endpoints }) => (
    <div key={title} className="flex w-full flex-col gap-1 pt-3">
      <h3 className="text-[15px] font-semibold text-[#20242d]">{title}</h3>
      {note && <p className="text-xs text-[#8f99a7]">{note}</p>}
      <ul className="flex w-full flex-col divide-y divide-[#f0f1f5]">
        {endpoints.map(({ method, path, description }) => (
          <li key={method + path} className="flex items-start gap-3 py-2.5">
            <span className={`mt-0.5 w-14 shrink-0 rounded-md py-0.5 text-center text-[11px] font-semibold ${METHOD_COLORS[method]}`}>
              {method}
            </span>
            <div className="min-w-0 flex-1">
              <code className="text-[13px] break-all text-[#20242d]">{path}</code>
              <p className="text-xs leading-[1.5] text-[#6a7789]">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  ))
}
