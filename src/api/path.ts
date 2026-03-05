// 构造带环境 stage 与版本号的接口前缀
// 形如：/api/{stage?}/v1/xxx

const STAGE = (import.meta as any).env?.VITE_API_STAGE as string | undefined
const VERSION = ((import.meta as any).env?.VITE_API_VERSION as string | undefined) || 'v1'

export const withApiPrefix = (path: string): string => {
  const cleaned = path.startsWith('/') ? path.slice(1) : path
  const stageSegment = STAGE ? `${STAGE}/` : ''
  return `/${stageSegment}${VERSION}/${cleaned}`
}

