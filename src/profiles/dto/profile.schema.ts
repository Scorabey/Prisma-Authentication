import { z } from 'zod'

const profileUpdateSchema = z.object({
    avatar: z.string().optional(),
    username: z.string().max(36, { error: "Username must be less than 36 characters" }).min(4, { error: "Username must be more than 4 characters" }).regex(/^[a-zA-Z0-9_]+$/, { error: "Only Latin letters, numbers, and underscores are available." }).optional(),
    description: z.string().max(500, { error: "Description must be less than 500 characters" }).optional()
})

const queryProfileSchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(20),
    page: z.coerce.number().int().min(1).default(1),
    orderBy: z.enum(["asc", "desc"]).default("asc"),
    search: z.string().optional()
})

export type ProfileUpdateDto = z.infer<typeof profileUpdateSchema>
export type QueryProfileDto = z.infer<typeof queryProfileSchema>

export {
    profileUpdateSchema,
    queryProfileSchema
}