// This file only keeps the Go tooling out of the frontend: Go skips directories that hold their
// own module, so "go test ./..." in the repository root does not walk into node_modules.
module frontend.invalid/web

go 1.25
