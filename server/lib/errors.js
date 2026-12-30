// Throw one of these anywhere in a route and the error handler turns it into a clean JSON reply.
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const badRequest = (msg) => new HttpError(400, msg);
export const notFound = (what = 'Not found') => new HttpError(404, what);
