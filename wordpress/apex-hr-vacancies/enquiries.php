<?php
/**
 * Website enquiries: contact and training forms on the Apex HR websites.
 *
 * Enquiries arrive from the Next.js sites through the same authenticated
 * submitter account as job applications, are saved in a dedicated table, and
 * are emailed to the configured notification recipient. A candidate's
 * optional CV is kept in the same private storage as application CVs and is
 * downloadable only from the protected enquiry screen.
 *
 * @package ApexHRVacancies
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'APEX_HR_ENQUIRIES_SCHEMA_VERSION', '1' );
define( 'APEX_HR_ENQUIRIES_OPTION', 'apex_hr_enquiries_schema_version' );
define( 'APEX_HR_ENQUIRIES_TABLE_SUFFIX', 'apex_hr_enquiries' );
define( 'APEX_HR_ENQUIRIES_CONSENT_VERSION', 'website-enquiry-v1' );

/**
 * Get the enquiries table name.
 *
 * @return string
 */
function apex_hr_enquiries_table_name() {
	global $wpdb;

	return $wpdb->prefix . APEX_HR_ENQUIRIES_TABLE_SUFFIX;
}

/**
 * Purposes an enquiry can have, keyed by the value the website sends.
 *
 * @return array<string, string>
 */
function apex_hr_enquiries_purposes() {
	return array(
		'hiring'     => __( 'Hiring support', 'apex-hr-vacancies' ),
		'hr-support' => __( 'HR support', 'apex-hr-vacancies' ),
		'candidate'  => __( 'Candidate enquiry', 'apex-hr-vacancies' ),
		'training'   => __( 'Training enquiry', 'apex-hr-vacancies' ),
	);
}

/**
 * Websites allowed to submit enquiries.
 *
 * @return array<string, string>
 */
function apex_hr_enquiries_sites() {
	return array(
		'uk'     => 'www.apexhrllc.co.uk',
		'global' => 'www.apexhrllc.com',
	);
}

/**
 * Create or upgrade the enquiries table without deleting data.
 *
 * @return bool
 */
function apex_hr_enquiries_install_schema() {
	global $wpdb;

	require_once ABSPATH . 'wp-admin/includes/upgrade.php';

	$table           = apex_hr_enquiries_table_name();
	$charset_collate = $wpdb->get_charset_collate();
	$sql             = "CREATE TABLE {$table} (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		public_uuid char(36) NOT NULL,
		idempotency_key char(36) DEFAULT NULL,
		site varchar(16) NOT NULL DEFAULT '',
		purpose varchar(32) NOT NULL DEFAULT '',
		topic varchar(200) NOT NULL DEFAULT '',
		full_name varchar(160) NOT NULL DEFAULT '',
		email varchar(254) NOT NULL DEFAULT '',
		phone varchar(40) NOT NULL DEFAULT '',
		whatsapp varchar(40) NOT NULL DEFAULT '',
		company varchar(200) NOT NULL DEFAULT '',
		role_title varchar(200) NOT NULL DEFAULT '',
		message longtext NOT NULL,
		private_cv_path varchar(1024) NOT NULL DEFAULT '',
		cv_original_filename varchar(255) NOT NULL DEFAULT '',
		cv_mime_type varchar(127) NOT NULL DEFAULT '',
		cv_file_size bigint(20) unsigned NOT NULL DEFAULT 0,
		notification_status varchar(32) NOT NULL DEFAULT 'pending',
		notification_error text NULL,
		privacy_consent tinyint(1) NOT NULL DEFAULT 0,
		consent_text_version varchar(64) NOT NULL DEFAULT '',
		consent_timestamp datetime NULL,
		source_url text NOT NULL,
		utm_source varchar(255) NOT NULL DEFAULT '',
		utm_medium varchar(255) NOT NULL DEFAULT '',
		utm_campaign varchar(255) NOT NULL DEFAULT '',
		utm_term varchar(255) NOT NULL DEFAULT '',
		utm_content varchar(255) NOT NULL DEFAULT '',
		created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY  (id),
		UNIQUE KEY public_uuid (public_uuid),
		UNIQUE KEY idempotency_key (idempotency_key),
		KEY email (email),
		KEY purpose (purpose),
		KEY created_at (created_at)
	) {$charset_collate};";

	dbDelta( $sql );

	$found = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $table ) ) );
	if ( $table !== $found ) {
		return false;
	}

	update_option( APEX_HR_ENQUIRIES_OPTION, APEX_HR_ENQUIRIES_SCHEMA_VERSION, false );
	return true;
}

/**
 * Install the table on first load after the plugin is updated.
 *
 * @return void
 */
function apex_hr_enquiries_maybe_upgrade_schema() {
	if ( version_compare( (string) get_option( APEX_HR_ENQUIRIES_OPTION, '0' ), APEX_HR_ENQUIRIES_SCHEMA_VERSION, '<' ) ) {
		apex_hr_enquiries_install_schema();
	}
}
add_action( 'plugins_loaded', 'apex_hr_enquiries_maybe_upgrade_schema', 5 );

/**
 * Find an enquiry already saved under an idempotency key.
 *
 * @param string $key Idempotency UUID.
 * @return object|null|WP_Error
 */
function apex_hr_enquiries_find_idempotent( $key ) {
	global $wpdb;
	$table = apex_hr_enquiries_table_name();
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT public_uuid FROM {$table} WHERE idempotency_key = %s LIMIT 1", $key ) );
	if ( '' !== $wpdb->last_error ) {
		return new WP_Error( 'apex_hr_enquiry_lookup_failed', __( 'Enquiries are temporarily unavailable.', 'apex-hr-vacancies' ), array( 'status' => 503 ) );
	}
	return $row;
}

/**
 * Save an enquiry (and an optional candidate CV), then email the team.
 *
 * @param WP_REST_Request $request REST request.
 * @return WP_REST_Response|WP_Error
 */
function apex_hr_enquiries_rest_submit( $request ) {
	global $wpdb;

	$invalid = new WP_Error( 'apex_hr_invalid_enquiry', __( 'Check the enquiry fields and try again.', 'apex-hr-vacancies' ), array( 'status' => 400 ) );

	if ( 0 !== stripos( (string) $request->get_header( 'content-type' ), 'multipart/form-data' ) ) {
		return new WP_Error( 'apex_hr_invalid_content_type', __( 'Submit the enquiry using the website form.', 'apex-hr-vacancies' ), array( 'status' => 415 ) );
	}

	$limits = array(
		'site'           => 16,
		'purpose'        => 32,
		'topic'          => 200,
		'name'           => 160,
		'email'          => 254,
		'phone'          => 40,
		'whatsapp'       => 40,
		'company'        => 200,
		'role'           => 200,
		'message'        => 5000,
		'consentVersion' => 64,
		'sourceUrl'      => 2048,
	);
	$values = array();
	foreach ( $limits as $field => $limit ) {
		$value = $request->get_param( $field );
		$value = null === $value ? '' : $value;
		if ( ! is_scalar( $value ) || strlen( (string) $value ) > $limit ) {
			return $invalid;
		}
		$values[ $field ] = trim( (string) $value );
	}

	$idempotency_key = sanitize_text_field( (string) $request->get_header( 'idempotency-key' ) );
	$submitted_key   = sanitize_text_field( (string) $request->get_param( 'idempotencyKey' ) );
	if ( ! preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $idempotency_key ) || ! hash_equals( $idempotency_key, $submitted_key ) ) {
		return new WP_Error( 'apex_hr_invalid_idempotency_key', __( 'Refresh the page and try again.', 'apex-hr-vacancies' ), array( 'status' => 400 ) );
	}

	$sites    = apex_hr_enquiries_sites();
	$purposes = apex_hr_enquiries_purposes();
	$email    = sanitize_email( $values['email'] );
	if (
		! isset( $sites[ $values['site'] ], $purposes[ $values['purpose'] ] ) ||
		'' === $values['name'] ||
		! is_email( $email ) ||
		'' === $values['message'] ||
		'true' !== $request->get_param( 'privacyConsent' ) ||
		APEX_HR_ENQUIRIES_CONSENT_VERSION !== $values['consentVersion']
	) {
		return $invalid;
	}

	$source_url = esc_url_raw( $values['sourceUrl'], array( 'https' ) );
	if ( ! $source_url || ! wp_http_validate_url( $source_url ) || $sites[ $values['site'] ] !== wp_parse_url( $source_url, PHP_URL_HOST ) ) {
		return $invalid;
	}

	$existing = apex_hr_enquiries_find_idempotent( $idempotency_key );
	if ( is_wp_error( $existing ) ) {
		return $existing;
	}
	if ( $existing ) {
		return new WP_REST_Response( array( 'success' => true, 'data' => array( 'uuid' => $existing->public_uuid, 'duplicate' => true ) ), 200 );
	}

	// A CV is optional and accepted only with a candidate enquiry.
	$files           = $request->get_file_params();
	$stored_filename = '';
	$stored_path     = '';
	$cv              = null;
	if ( isset( $files['cv'] ) && UPLOAD_ERR_NO_FILE !== (int) $files['cv']['error'] ) {
		if ( 'candidate' !== $values['purpose'] ) {
			return $invalid;
		}
		$cv = apex_hr_applications_validate_cv_upload( $files['cv'] );
		if ( is_wp_error( $cv ) ) {
			return new WP_Error( 'apex_hr_invalid_cv', $cv->get_error_message(), array( 'status' => 400 ) );
		}
		$directory       = apex_hr_applications_private_directory();
		$stored_filename = is_wp_error( $directory ) ? $directory : apex_hr_applications_random_cv_filename( $cv['extension'] );
		if ( is_wp_error( $stored_filename ) ) {
			return new WP_Error( 'apex_hr_storage_unavailable', __( 'Enquiries are temporarily unavailable.', 'apex-hr-vacancies' ), array( 'status' => 503 ) );
		}
		$stored_path = trailingslashit( $directory ) . $stored_filename;
		if ( ! move_uploaded_file( $cv['temporary'], $stored_path ) ) {
			return new WP_Error( 'apex_hr_storage_unavailable', __( 'Enquiries are temporarily unavailable.', 'apex-hr-vacancies' ), array( 'status' => 503 ) );
		}
		if ( DIRECTORY_SEPARATOR !== '\\' && ( ! @chmod( $stored_path, 0600 ) || 0600 !== ( fileperms( $stored_path ) & 0777 ) ) ) {
			wp_delete_file( $stored_path );
			return new WP_Error( 'apex_hr_storage_unavailable', __( 'Enquiries are temporarily unavailable.', 'apex-hr-vacancies' ), array( 'status' => 503 ) );
		}
	}

	$attribution = array();
	foreach ( array( 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content' ) as $field ) {
		$value = $request->get_param( $field );
		$attribution[ $field ] = is_scalar( $value ) ? sanitize_text_field( substr( (string) $value, 0, 255 ) ) : '';
	}

	$public_uuid = wp_generate_uuid4();
	$created_at  = current_time( 'mysql', true );
	$record      = array(
		'public_uuid'          => $public_uuid,
		'idempotency_key'      => $idempotency_key,
		'site'                 => $values['site'],
		'purpose'              => $values['purpose'],
		'topic'                => sanitize_text_field( $values['topic'] ),
		'full_name'            => sanitize_text_field( $values['name'] ),
		'email'                => $email,
		'phone'                => sanitize_text_field( $values['phone'] ),
		'whatsapp'             => sanitize_text_field( $values['whatsapp'] ),
		'company'              => sanitize_text_field( $values['company'] ),
		'role_title'           => sanitize_text_field( $values['role'] ),
		'message'              => sanitize_textarea_field( $values['message'] ),
		'private_cv_path'      => $stored_filename,
		'cv_original_filename' => $cv ? $cv['original_name'] : '',
		'cv_mime_type'         => $cv ? $cv['mime'] : '',
		'cv_file_size'         => $cv ? $cv['size'] : 0,
		'notification_status'  => 'pending',
		'privacy_consent'      => 1,
		'consent_text_version' => $values['consentVersion'],
		'consent_timestamp'    => $created_at,
		'source_url'           => $source_url,
		'created_at'           => $created_at,
	) + $attribution;

	$inserted = $wpdb->insert( apex_hr_enquiries_table_name(), $record );
	if ( false === $inserted ) {
		if ( '' !== $stored_path ) {
			wp_delete_file( $stored_path );
		}
		$existing = apex_hr_enquiries_find_idempotent( $idempotency_key );
		if ( $existing && ! is_wp_error( $existing ) ) {
			return new WP_REST_Response( array( 'success' => true, 'data' => array( 'uuid' => $existing->public_uuid, 'duplicate' => true ) ), 200 );
		}
		return new WP_Error( 'apex_hr_enquiry_save_failed', __( 'Enquiries are temporarily unavailable.', 'apex-hr-vacancies' ), array( 'status' => 503 ) );
	}

	$enquiry_id = (int) $wpdb->insert_id;
	$admin_url  = add_query_arg( array( 'page' => 'apex-hr-enquiries', 'enquiry_id' => $enquiry_id ), admin_url( 'admin.php' ) );
	$recipient  = sanitize_email( (string) get_option( APEX_HR_APPLICATIONS_RECIPIENT_OPTION, APEX_HR_APPLICATIONS_DEFAULT_RECIPIENT ) );
	if ( ! is_email( $recipient ) ) {
		$recipient = APEX_HR_APPLICATIONS_DEFAULT_RECIPIENT;
	}

	$lines = array(
		'Reason: ' . $purposes[ $values['purpose'] ],
		'Topic: ' . ( '' !== $record['topic'] ? $record['topic'] : 'Not provided' ),
		'Name: ' . $record['full_name'],
		'Email: ' . $email,
		'Phone: ' . ( '' !== $record['phone'] ? $record['phone'] : 'Not provided' ),
		'WhatsApp: ' . ( '' !== $record['whatsapp'] ? $record['whatsapp'] : 'Not provided' ),
	);
	if ( '' !== $record['company'] ) {
		$lines[] = 'Company: ' . $record['company'];
	}
	if ( '' !== $record['role_title'] ) {
		$lines[] = 'Role: ' . $record['role_title'];
	}
	$lines[] = 'Website: ' . $sites[ $values['site'] ];
	$lines[] = 'Page: ' . $source_url;
	$lines[] = '';
	$lines[] = $record['message'];
	$lines[] = '';
	if ( $cv ) {
		$lines[] = 'CV: stored privately. Download it from the enquiry screen.';
	}
	$lines[] = 'View enquiry: ' . $admin_url;

	$mail_sent = false;
	try {
		$mail_sent = wp_mail(
			$recipient,
			sprintf( 'Website enquiry (%1$s): %2$s', $purposes[ $values['purpose'] ], $record['full_name'] ),
			implode( "\n", $lines ),
			array( 'Reply-To: ' . $record['full_name'] . ' <' . $email . '>' )
		);
	} catch ( Throwable $exception ) {
		$mail_sent = false;
	}
	$wpdb->update(
		apex_hr_enquiries_table_name(),
		array(
			'notification_status' => $mail_sent ? 'sent' : 'failed',
			'notification_error'  => $mail_sent ? null : 'WordPress mail delivery failed.',
		),
		array( 'id' => $enquiry_id )
	);
	if ( ! $mail_sent ) {
		error_log( '[Apex HR] Enquiry notification delivery failed.' );
	}

	return new WP_REST_Response( array( 'success' => true, 'data' => array( 'uuid' => $public_uuid, 'duplicate' => false ) ), 201 );
}

/**
 * Register the enquiry submission route (same submitter account as applications).
 *
 * @return void
 */
function apex_hr_enquiries_register_rest_routes() {
	register_rest_route(
		'apex-hr/v1',
		'/enquiries',
		array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => 'apex_hr_enquiries_rest_submit',
			'permission_callback' => 'apex_hr_applications_rest_permission',
		)
	);
}
add_action( 'rest_api_init', 'apex_hr_enquiries_register_rest_routes' );

/**
 * Add the Enquiries screen beside Applications.
 *
 * @return void
 */
function apex_hr_enquiries_register_admin() {
	add_submenu_page(
		'edit.php?post_type=vacancy',
		__( 'Website Enquiries', 'apex-hr-vacancies' ),
		__( 'Website Enquiries', 'apex-hr-vacancies' ),
		'manage_apex_hr_applications',
		'apex-hr-enquiries',
		'apex_hr_enquiries_render_page'
	);
}
add_action( 'admin_menu', 'apex_hr_enquiries_register_admin' );

/**
 * Render the enquiries list, or one enquiry when an ID is requested.
 *
 * @return void
 */
function apex_hr_enquiries_render_page() {
	global $wpdb;

	apex_hr_applications_require_management_capability();
	$table    = apex_hr_enquiries_table_name();
	$purposes = apex_hr_enquiries_purposes();
	$sites    = apex_hr_enquiries_sites();

	if ( isset( $_GET['enquiry_id'] ) ) {
		$enquiry_id = absint( $_GET['enquiry_id'] );
		$enquiry    = $enquiry_id ? $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d", $enquiry_id ) ) : null;
		if ( ! $enquiry ) {
			wp_die( esc_html__( 'Enquiry not found.', 'apex-hr-vacancies' ), '', array( 'response' => 404 ) );
		}

		$rows = array(
			__( 'Received (UTC)', 'apex-hr-vacancies' ) => $enquiry->created_at,
			__( 'Website', 'apex-hr-vacancies' )        => isset( $sites[ $enquiry->site ] ) ? $sites[ $enquiry->site ] : $enquiry->site,
			__( 'Reason', 'apex-hr-vacancies' )         => isset( $purposes[ $enquiry->purpose ] ) ? $purposes[ $enquiry->purpose ] : $enquiry->purpose,
			__( 'Topic', 'apex-hr-vacancies' )          => $enquiry->topic,
			__( 'Name', 'apex-hr-vacancies' )           => $enquiry->full_name,
			__( 'Email', 'apex-hr-vacancies' )          => $enquiry->email,
			__( 'Phone', 'apex-hr-vacancies' )          => $enquiry->phone,
			__( 'WhatsApp', 'apex-hr-vacancies' )       => $enquiry->whatsapp,
			__( 'Company', 'apex-hr-vacancies' )        => $enquiry->company,
			__( 'Role', 'apex-hr-vacancies' )           => $enquiry->role_title,
			__( 'Message', 'apex-hr-vacancies' )        => $enquiry->message,
			__( 'Page', 'apex-hr-vacancies' )           => $enquiry->source_url,
			__( 'Email notification', 'apex-hr-vacancies' ) => $enquiry->notification_status,
			__( 'Privacy consent', 'apex-hr-vacancies' ) => (int) $enquiry->privacy_consent ? $enquiry->consent_text_version . ' at ' . $enquiry->consent_timestamp : 'No',
			__( 'Campaign', 'apex-hr-vacancies' )       => trim( implode( ' / ', array_filter( array( $enquiry->utm_source, $enquiry->utm_medium, $enquiry->utm_campaign ) ) ) ),
		);

		echo '<div class="wrap"><h1>' . esc_html__( 'Website enquiry', 'apex-hr-vacancies' ) . '</h1>';
		echo '<p><a href="' . esc_url( admin_url( 'admin.php?page=apex-hr-enquiries' ) ) . '">' . esc_html__( 'Back to enquiries', 'apex-hr-vacancies' ) . '</a></p>';
		echo '<table class="widefat striped"><tbody>';
		foreach ( $rows as $label => $value ) {
			echo '<tr><th scope="row" style="width:200px">' . esc_html( $label ) . '</th><td style="white-space:pre-wrap;overflow-wrap:anywhere">' . esc_html( (string) $value ) . '</td></tr>';
		}
		echo '</tbody></table>';

		if ( '' !== $enquiry->private_cv_path ) {
			echo '<h2>' . esc_html__( 'CV file', 'apex-hr-vacancies' ) . '</h2>';
			$cv_file = apex_hr_applications_resolve_cv_file( $enquiry->private_cv_path );
			if ( current_user_can( 'download_apex_hr_cvs' ) && ! is_wp_error( $cv_file ) ) {
				$url = wp_nonce_url(
					add_query_arg( array( 'action' => 'apex_hr_download_enquiry_cv', 'enquiry_id' => $enquiry_id ), admin_url( 'admin-post.php' ) ),
					'apex_hr_download_enquiry_cv_' . $enquiry_id
				);
				echo '<p><a class="button" href="' . esc_url( $url ) . '">' . esc_html__( 'Download CV', 'apex-hr-vacancies' ) . '</a> ' . esc_html( $enquiry->cv_original_filename ) . '</p>';
			} else {
				echo '<p>' . esc_html__( 'The CV file is not available.', 'apex-hr-vacancies' ) . '</p>';
			}
		}
		echo '</div>';
		return;
	}

	$enquiries = $wpdb->get_results( "SELECT id, created_at, site, purpose, topic, full_name, email, notification_status, private_cv_path FROM {$table} ORDER BY created_at DESC LIMIT 200" );

	echo '<div class="wrap"><h1>' . esc_html__( 'Website enquiries', 'apex-hr-vacancies' ) . '</h1>';
	echo '<p>' . esc_html__( 'Contact and training enquiries sent from the Apex HR websites. The latest 200 are shown.', 'apex-hr-vacancies' ) . '</p>';
	if ( empty( $enquiries ) ) {
		echo '<p>' . esc_html__( 'No enquiries yet.', 'apex-hr-vacancies' ) . '</p></div>';
		return;
	}
	echo '<table class="widefat striped"><thead><tr>';
	foreach ( array( 'Received (UTC)', 'Name', 'Email', 'Reason', 'Topic', 'Website', 'CV', 'Email sent' ) as $heading ) {
		echo '<th scope="col">' . esc_html( $heading ) . '</th>';
	}
	echo '</tr></thead><tbody>';
	foreach ( $enquiries as $enquiry ) {
		$view = add_query_arg( array( 'page' => 'apex-hr-enquiries', 'enquiry_id' => (int) $enquiry->id ), admin_url( 'admin.php' ) );
		echo '<tr>';
		echo '<td><a href="' . esc_url( $view ) . '">' . esc_html( $enquiry->created_at ) . '</a></td>';
		echo '<td>' . esc_html( $enquiry->full_name ) . '</td>';
		echo '<td>' . esc_html( $enquiry->email ) . '</td>';
		echo '<td>' . esc_html( isset( $purposes[ $enquiry->purpose ] ) ? $purposes[ $enquiry->purpose ] : $enquiry->purpose ) . '</td>';
		echo '<td>' . esc_html( $enquiry->topic ) . '</td>';
		echo '<td>' . esc_html( isset( $sites[ $enquiry->site ] ) ? $sites[ $enquiry->site ] : $enquiry->site ) . '</td>';
		echo '<td>' . esc_html( '' !== $enquiry->private_cv_path ? 'Yes' : '' ) . '</td>';
		echo '<td>' . esc_html( $enquiry->notification_status ) . '</td>';
		echo '</tr>';
	}
	echo '</tbody></table></div>';
}

/**
 * Stream an enquiry CV to an authorised administrator.
 *
 * @return void
 */
function apex_hr_enquiries_download_cv() {
	global $wpdb;

	if ( ! is_user_logged_in() || ! current_user_can( 'download_apex_hr_cvs' ) ) {
		wp_die( esc_html__( 'You are not allowed to download CVs.', 'apex-hr-vacancies' ), '', array( 'response' => 403 ) );
	}
	$enquiry_id = isset( $_GET['enquiry_id'] ) ? absint( $_GET['enquiry_id'] ) : 0;
	check_admin_referer( 'apex_hr_download_enquiry_cv_' . $enquiry_id );

	$table   = apex_hr_enquiries_table_name();
	$enquiry = $enquiry_id ? $wpdb->get_row( $wpdb->prepare( "SELECT private_cv_path, cv_original_filename, cv_mime_type FROM {$table} WHERE id = %d", $enquiry_id ) ) : null;
	$file    = $enquiry ? apex_hr_applications_resolve_cv_file( $enquiry->private_cv_path ) : new WP_Error( 'missing', '' );
	if ( is_wp_error( $file ) ) {
		wp_die( esc_html__( 'The CV file could not be found.', 'apex-hr-vacancies' ), '', array( 'response' => 404 ) );
	}

	$name = sanitize_file_name( $enquiry->cv_original_filename );
	if ( '' === $name ) {
		$name = 'candidate-cv.' . pathinfo( $enquiry->private_cv_path, PATHINFO_EXTENSION );
	}
	nocache_headers();
	header( 'Content-Type: ' . ( '' !== $enquiry->cv_mime_type ? $enquiry->cv_mime_type : 'application/octet-stream' ) );
	header( 'Content-Disposition: attachment; filename="' . str_replace( '"', '', $name ) . '"; filename*=UTF-8\'\'' . rawurlencode( $name ) );
	header( 'Content-Length: ' . filesize( $file ) );
	header( 'X-Content-Type-Options: nosniff' );
	readfile( $file );
	exit;
}
add_action( 'admin_post_apex_hr_download_enquiry_cv', 'apex_hr_enquiries_download_cv' );
