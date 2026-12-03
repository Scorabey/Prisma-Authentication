import { z } from 'zod'

const profileUpdateSchema = z.object({
    avatar: z.string().optional(),
    username: z.string().max(36, { error: "Username must be less than 36 characters" }).min(4, { error: "Username must be more than 4 characters" }).optional(),
    description: z.string().max(500, { error: "Description must be less than 500 characters" }).optional()
})

export type ProfileUpdateDto = z.infer<typeof profileUpdateSchema>

export {
    profileUpdateSchema
}