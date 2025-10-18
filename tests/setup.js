// Prevent server from actually listening during tests
jest.spyOn(require('express').application, 'listen').mockImplementation(() => ({
    close: jest.fn(),
}));