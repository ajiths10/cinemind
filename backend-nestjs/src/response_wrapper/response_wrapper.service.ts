import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ResponseWrapperService {
    /**
     * Validates a parameter, throwing `NotFoundException` if invalid.
     *
     * Considers invalid: `null`, `undefined`, `false`, `0`, negative numbers,
     * `NaN`, empty/whitespace strings, empty arrays, arrays with only null/undefined,
     * empty objects, and objects with all null/undefined values.
     * @param {T} param - The value to validate.
     * @param {string} msg - Error message for `NotFoundException`.
     * @returns {T} The original `param` if validation passes.
     * @throws {NotFoundException} If `param` is invalid.
     */
    _validateParam<T>(param: T, msg: string): T {
        if (
            param === null ||
            param === undefined ||
            (typeof param === 'boolean' && param === false) ||
            (typeof param === 'string' && param.trim() === '') ||
            (typeof param === 'number' && (param <= 0 || isNaN(param))) ||
            (Array.isArray(param) && (param.length === 0 || param.every((item) => item === null || item === undefined))) ||
            (typeof param === 'object' &&
                !Array.isArray(param) &&
                (Object.keys(param).length === 0 || Object.values(param).every((val) => val === null || val === undefined)))
        ) {
            throw new NotFoundException({ status: false, message: msg });
        }
        return param;
    }

    /**
     * Throws a ConflictException if the provided condition is truthy.
     * @param {T} condition - The condition to check. If this evaluates to true, the exception is thrown.
     * @param {string} message - The error message for `ConflictException`.
     * @throws {ConflictException} Throws an exception when the condition is true.
     */
    _expectConflictCheck<T>(condition: T, message: string) {
        if (condition) {
            throw new ConflictException({
                status: false,
                message: message,
            });
        }
    }
}
