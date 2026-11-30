import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { MAX_CONTEXT_FIELD, MAX_MESSAGE, MIN_MESSAGE } from './constants';
import { BugSeverity, BugStatus } from './enum';

@InputType()
export class BugContextInput {
  @Field(() => String)
  @IsString()
  @MaxLength(MAX_CONTEXT_FIELD)
  page!: string;

  @Field(() => String)
  @IsString()
  @MaxLength(MAX_CONTEXT_FIELD)
  userAgent!: string;

  @Field(() => String)
  @IsString()
  @MaxLength(64)
  viewport!: string;

  @Field(() => String)
  @IsString()
  @MaxLength(32)
  locale!: string;
}

@InputType()
export class ReportBugInput {
  @Field(() => BugSeverity)
  @IsEnum(BugSeverity)
  severity!: BugSeverity;

  @Field(() => String, {
    description: 'What went wrong, in the reader own words.',
  })
  @IsString()
  @MinLength(MIN_MESSAGE)
  @MaxLength(MAX_MESSAGE)
  message!: string;

  @Field(() => BugContextInput)
  @ValidateNested()
  @Type(() => BugContextInput)
  context!: BugContextInput;

  // Storage key of an already-uploaded screenshot; a UUID is the only shape
  // our storage ever mints, so anything else didn't come from an upload.
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsUUID()
  imageKey?: string | null;
}

@InputType()
export class BlockReporterInput {
  @Field(() => String, { description: 'A report by the account to act on.' })
  @IsUUID()
  reportId!: string;

  @Field(() => Boolean)
  @IsBoolean()
  blocked!: boolean;
}

@InputType()
export class BugStatusInput {
  @Field(() => String)
  @IsUUID()
  id!: string;

  @Field(() => BugStatus)
  @IsEnum(BugStatus)
  status!: BugStatus;
}
