// plane-spa-scripts replaces retired plane-alert root/scripts .js fleet tooling.
package main

import (
	"fmt"
	"os"
)

func main() {
	if len(os.Args) < 2 {
		usage()
		os.Exit(2)
	}
	switch os.Args[1] {
	case "post-build":
		if err := postBuild(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	case "lint-fcm-sw":
		if err := lintNoFcmSw(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	case "lint-notification-delivery":
		if err := lintNotificationDelivery(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	case "prepare-functions-shared":
		if err := prepareFunctionsShared(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	case "dev-db-server":
		if err := devDBServer(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	default:
		usage()
		os.Exit(2)
	}
}

func usage() {
	fmt.Fprintln(os.Stderr, "usage: plane-spa-scripts <post-build|lint-fcm-sw|lint-notification-delivery|prepare-functions-shared|dev-db-server>")
}