import { IsString, Matches, MaxLength, MinLength } from "class-validator"

export class ProfileUpdateDto {
    @IsString()
    @MaxLength(36, { message: "Username must be less than 36 characters" })
    @MinLength(4, { message: "Username must be more than 4 characters" })
    @Matches(/^[a-zA-Z0-9_]+$/, { message: "Only Latin letters, numbers, and underscores are available." })
    username?: string

    @IsString()
    avatar?: string

    @IsString()
    @MaxLength(500, { message: "Description must be less than 500 characters" })
    description?: string
}