import { readFile }                   from 'node:fs/promises'
import path                           from 'node:path'

import { AppError }                   from '../../error/app-error'
import { appErrorCodes }              from '../../error/app-error'
import { normalizeString }            from '../../utils'
import { promptDirectoryEnv }         from '../config'
import { promptNotFoundMessage }      from '../config'
import { promptSearchSubdirectories } from '../config'

const promptCache = new Map<string, string>()

const getPromptDirectories = (): Array<string> => {
  const customDirectory = normalizeString(process.env[promptDirectoryEnv])

  const rootDirectories = promptSearchSubdirectories.map((segments) =>
    path.resolve(process.cwd(), ...segments))

  return [customDirectory ? path.resolve(customDirectory) : null, ...rootDirectories].filter((
    value
  ): value is string => Boolean(value))
}

const readPromptTemplate = async (promptPath: string): Promise<string | null> => {
  try {
    const prompt = (await readFile(promptPath, 'utf8')).trim()

    return prompt.length > 0 ? prompt : null
  } catch {
    return null
  }
}

const findPromptTemplate = async (promptFileName: string): Promise<string | null> => {
  const directories = getPromptDirectories()
  const promptPaths = directories.map((directoryPath) => path.join(directoryPath, promptFileName))
  const promptCandidates = await Promise.all(
    promptPaths.map(async (promptPath) => readPromptTemplate(promptPath))
  )

  return promptCandidates.find((value): value is string => Boolean(value)) ?? null
}

export const getAnalysisPrompt = async (promptFileName: string): Promise<string> => {
  const cachedPrompt = promptCache.get(promptFileName)

  if (cachedPrompt) {
    return cachedPrompt
  }

  const prompt = await findPromptTemplate(promptFileName)

  if (prompt) {
    promptCache.set(promptFileName, prompt)

    return prompt
  }

  throw new AppError({
    code: appErrorCodes.misconfiguration,
    message: promptNotFoundMessage,
    statusCode: 503,
    logMessage: `Prompt file "${promptFileName}" was not found`,
  })
}
