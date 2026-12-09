// The server's secrets, read and checked in one place. A ticket that needs one adds it to the
// schema here, so a missing secret fails when the server starts using it, with its name.
import { z } from 'zod'

const Env = z.object({})

export const serverEnv = () => Env.parse(process.env)
