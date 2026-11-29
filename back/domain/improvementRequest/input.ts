import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { MAX_CONTEXT_FIELD, MAX_MESSAGE, MIN_MESSAGE } from './constants';
import { ImprovementImportance, ImprovementStatus } from './enum';

@InputType()
export class SuggestionContextInput {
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
export class RequestImprovementInput {
  @Field(() => ImprovementImportance)
  @IsEnum(ImprovementImportance)
  importance!: ImprovementImportance;

  @Field(() => String, {
    description: 'The idea, in the person own words.',
  })
  @IsString()
  @MinLength(MIN_MESSAGE)
  @MaxLength(MAX_MESSAGE)
  message!: string;

  @Field(() => SuggestionContextInput)
  @ValidateNested()
  @Type(() => SuggestionContextInput)
  context!: SuggestionContextInput;
}

@InputType()
export class ImprovementStatusInput {
  @Field(() => String)
  @IsUUID()
  id!: string;

  @Field(() => ImprovementStatus)
  @IsEnum(ImprovementStatus)
  status!: ImprovementStatus;
}
