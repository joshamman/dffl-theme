<?php
/**
 * Ask Steve: the dive log and the sea life list.
 *
 * Both come from the dive site itself, so new dives show up here without a theme update.
 * They are records of what happened, never advice: dffl_ask_advice() keeps them out of
 * questions about what somebody should do.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

/**
 * Josh's and Amy's own notes that the dive site doesn't show, by dive.
 * Their words, with typing slips fixed. Left out: remarks about other divers and shops. A "josh" note in dives.json wins over the one here.
 */
function dffl_ask_notes() {
	return array(
		'josh' => array(
			'1'  => 'Won lots of gear because no one else showed up.',
			'9'  => 'Stupid app went into snorkel mode.',
			'14' => 'Learned about thermocline. It’s cold. Like hurts your head cold cold.',
			'23' => 'Smooth first dive. No other guests.',
			'24' => 'Mask leaked a lot. Saw lots of crabs and sleeping fish. Almost ran out of air. I had the camera on video but thought on photo so lots of Blair Witch footage :(',
			'25' => 'Nice easy dive. Lots of fish along the reef edge. Saw cannons and anchor. Cannon balls you could pick up defended by a fierce black fish.',
			'26' => 'Accidentally took us to this wreck again. Was supposed to be Matthew (named after the hurricane) but was fun to see the ship in daylight. All the guides were cracking up under water when they realized it. Still fun.',
			'29' => 'Saw dolphins from the boat. Lots of fish. Surface current made getting back to boat hard. Skates, puffers, parrots.',
			'30' => 'Worst dive yet. Mask issues, took it off completely several times. Eventually one of the instructors traded masks. Sore ribs from jungle river rope swing. Puked 2x. Would have been amazing otherwise.',
			'33' => 'Starfish on our Seavis tour. Saw a baby!',
			'34' => 'Great visibility. Nice and smooth. No mask issues. Lots of squirrelfish with “hats”.',
			'37' => 'A weight fell on my foot between dives. Tried to kick and the fin hit exactly where the weight did. Went down and right back up.',
			'38' => 'Terrible. No vis, under weighted, new gear, not fun. Second attempt with 5 lb more. Still no joy.',
			'40' => 'First dry suit dive! And first accidental ascent of the day.',
			'43' => 'Deep training dive. Dry suit. Second accidental ascent popped my left ear pretty badly.',
			'44' => 'Attempt at buoyancy dive. Left ear super painful. Aborted.',
			'46' => 'Did navigation. Hard to see my compass.',
			'47' => 'Fingers got numb. Wore my sharkskin shorts and both wetsuits. One mask leaked. Other fogged.',
			'50' => 'Huge sea turtle. Seahorse, crabs, lots of fish.',
			'51' => 'Lots of current and swells. Struggled. Not much to see.',
			'54' => 'Octopus.',
			'55' => 'Scorpion fish.',
			'58' => 'Saw a spotted moray eel, crabs, squid, peacock flounder, all the other usual suspects: squirrel, puffer, grunts, sergeant major. Need a lighter light.',
			'59' => 'Fireworms, lots of fish under things, huge sponge, so much life.',
			'63' => 'Dry suit training. 3 piece thermal was chilly at 60.',
			'70' => 'Dry suit with snow suit. Under weighted at 20 lb.',
			'72' => 'Had to add 8 lb in pockets.',
		),
		'amy'  => array(
			'1'    => 'Diving for turkeys attached to bottles, used compass for direction. Won dive computer!',
			'24'   => 'Night dive at our first wreck, super cool.',
			'27'   => 'The Wall was a rare cliff dive at Catalina Island. 45 minute boat ride, rain on the way there and back but clear for diving.',
			'28'   => 'A lot of sea urchins. One snorkeler with us saw a hammerhead, we didn’t!!',
			'43'   => 'Tumbled a bit in the deep but recovered.',
			'44'   => 'Difficult with dry suit.',
			'amy2' => 'Wreck and navigation dives, all in one. I passed!!',
			'amy5' => 'Mostly just testing new equipment.',
		),
	);
}

/** The weight we wore, in pounds, where a log or a paper book has it. A blank stays a blank: never guess. */
function dffl_ask_pounds() {
	return array(
		'18' => 'Amy 10',
		'20' => 'Amy 12',
		'23' => 'Josh 12, Amy 12',
		'24' => 'Josh 14, Amy 12',
		'25' => 'Josh 12, Amy 12',
		'26' => 'Josh 12, Amy 12',
		'27' => 'Amy 12',
		'28' => 'Amy 12',
		'29' => 'Josh 12, Amy 12',
		'30' => 'Josh 12, Amy 12',
		'34' => 'Amy 12',
		'35' => 'Amy 12',
		'36' => 'Josh 12, Amy 12',
		'37' => 'Amy 12',
		'38' => 'Josh 16 and 21',
		'40' => 'Josh 22, Amy 18',
		'43' => 'Josh 20, Amy 18',
		'44' => 'Josh 20, Amy 18',
		'46' => 'Josh 26',
		'47' => 'Josh 24',
		'48' => 'Amy 24 (18 in Amy’s book)',
		'50' => 'Josh 12, Amy 12',
		'51' => 'Josh 12, Amy 14',
		'52' => 'Amy 12',
		'53' => 'Amy 12',
		'55' => 'Amy 12',
		'56' => 'Amy 12',
		'57' => 'Amy 12',
		'58' => 'Josh 12',
		'59' => 'Josh 12',
		'63' => 'Josh 20',
		'68' => 'Josh 20',
		'70' => 'Josh 20',
		'amy' => 'Amy 12',
		'amy2' => 'Amy 18',
		'amy5' => 'Amy 18',
	);
}

/** A file of the dive site: from this server's disk when it lives here, else over the web. */
function dffl_ask_dive_file( $name ) {
	$url  = dffl_dives_url( $name );
	$home = trailingslashit( home_url() );
	$disk = ABSPATH . ltrim( substr( $url, strlen( $home ) ), '/' );
	if ( 0 === strpos( $url, $home ) && is_readable( $disk ) ) {
		return (string) file_get_contents( $disk ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	}
	$reply = wp_remote_get( $url, array( 'timeout' => 6, 'user-agent' => 'DFFL theme' ) );
	return 200 === wp_remote_retrieve_response_code( $reply ) ? wp_remote_retrieve_body( $reply ) : '';
}

/** Every dive and animal as something Steve can find. Read again once a day. */
function dffl_ask_dives() {
	static $now;
	if ( $now ) {
		return $now;
	}
	$saved = get_option( 'dffl_ask_dives' );
	$good  = is_array( $saved ) && DFFL_VERSION === $saved['version'] && dffl_dives_url() === $saved['from'];
	if ( $good && $saved['time'] > time() - ( $saved['list'] ? DAY_IN_SECONDS : HOUR_IN_SECONDS ) ) {
		$now = $saved['list'];
		return $now;
	}
	$dives = json_decode( preg_replace( '~(?<=\pL)\'(?=\pL)~u', '’', dffl_ask_dive_file( 'dives.json' ) ), true );
	preg_match( '~window\.WILD=(\[.*\]);?[ \t]*$~m', $dives ? dffl_ask_dive_file( 'app.js' ) : '', $wild );
	$now = dffl_ask_dive_list( is_array( $dives ) ? $dives : array(), $wild ? (array) json_decode( $wild[1], true ) : array() );
	if ( ! $now && $good ) {
		$now = $saved['list']; // The dive site didn't answer. Keep what we had.
	}
	update_option( 'dffl_ask_dives', array( 'version' => DFFL_VERSION, 'from' => dffl_dives_url(), 'time' => time(), 'list' => $now ), false );
	return $now;
}

function dffl_ask_dive_list( $dives, $animals ) {
	$places = array( 'roatan' => 'Roatán, Honduras', 'bayahibe' => 'Bayahibe, Dominican Republic', 'dominica' => 'Dominica', 'lakes' => 'Michigan and Ohio' );
	$notes  = dffl_ask_notes();
	$pounds = dffl_ask_pounds();
	$differ = 'The right weight is different for every diver, so check your own.';
	$met    = array();
	$clips  = array();
	foreach ( $animals as $animal ) {
		foreach ( $animal['d'] ?? array() as $id ) {
			$met[ $id ][] = ( empty( $animal['p'] ) ? '' : 'probably ' ) . $animal['n'];
		}
	}
	// The records, worked out from the numbers. Snorkels and pools don't count.
	$real = array_filter( $dives, static function ( $dive ) {
		return ! empty( $dive['ft'] ) && ! in_array( $dive['kind'] ?? '', array( 'snorkel', 'pool' ), true );
	} );
	$most = array();
	foreach ( array( 'ft' => 'max', 'min' => 'max', 'f' => 'min' ) as $key => $pick ) {
		$all          = array_filter( array_column( $real, $key ) );
		$most[ $key ] = $all ? $pick( $all ) : 0;
	}
	$last = $dives ? max( array_column( $dives, 'when' ) ) : '';
	$list = array();
	foreach ( $dives as $dive ) {
		if ( ! isset( $dive['id'], $dive['t'], $dive['when'] ) ) {
			continue;
		}
		$id    = (string) $dive['id'];
		$day   = $dive['days'] ?? date_i18n( 'F j, Y', strtotime( substr( $dive['when'], 0, 10 ) ) );
		$place = ( isset( $dive['sure'] ) && ! $dive['sure'] ? 'Probably ' : '' ) . ( $dive['s'] ?? '' );
		$water = array();
		foreach ( array( 'ft' => '%s feet', 'min' => '%s minutes', 'f' => '%s°F' ) as $key => $say ) {
			if ( ! empty( $dive[ $key ] ) ) {
				$water[] = sprintf( $say, $dive[ $key ] );
			}
		}
		$records = array();
		if ( in_array( $dive, $real, true ) ) {
			foreach ( array( 'ft' => 'Our deepest dive.', 'min' => 'Our longest dive.', 'f' => 'Our coldest dive.' ) as $key => $say ) {
				if ( $most[ $key ] && ( $dive[ $key ] ?? 0 ) === $most[ $key ] ) {
					$records[] = $say;
				}
			}
		}
		if ( $last === $dive['when'] ) {
			$records[] = 'Our latest dive.';
		}
		$own = $dive['amy']['note'] ?? '';
		$amy = trim( $own . ' ' . ( $notes['amy'][ $id ] ?? '' ) );
		$jo  = $dive['josh']['note'] ?? $notes['josh'][ $id ] ?? '';
		$pic = array();
		foreach ( $dive['media'] ?? array() as $m ) {
			$file = isset( $m['v'] ) ? 'v/' . $m['v'] . '.jpg' : ( isset( $m['p'] ) ? 'p/' . $m['p'] . '.jpg' : '' );
			if ( $file ) {
				$pic[] = array( $m['t'] ?? '', $file );
			}
		}
		$list[] = dffl_ask_dive_item( array(
			'title' => $dive['t'],
			'where' => trim( $place . ', ' . $day, ', ' ),
			'parts' => array_filter( array(
				'line'  => $dive['line'] ?? '',
				'fact'  => implode( ' ', $records ) . ( $records && $water ? ' ' : '' ) . ( $water ? implode( ', ', $water ) . '.' : '' ),
				'josh'  => $jo ? 'Josh’s log: ' . $jo : '',
				'amy'   => $amy ? 'Amy’s log: ' . $amy : '',
				'lb'    => isset( $pounds[ $id ] ) ? 'Weight in pounds: ' . $pounds[ $id ] . '. ' . $differ : '',
			) ),
			'met'   => $met[ $id ] ?? array(),
			'pics'  => $pic,
			'extra' => ( $places[ $dive['reg'] ?? '' ] ?? '' ) . ( empty( $dive['night'] ) ? '' : ' night dive' ) . ( 'snorkel' === ( $dive['kind'] ?? '' ) ? ' snorkel, not a scuba dive' : '' ) . ( 'amy' === ( $dive['kind'] ?? '' ) ? ' Amy without Josh' : '' ),
			'go'    => '#dive/' . $id,
			'map'   => isset( $places[ $dive['reg'] ?? '' ] ) ? '#map/' . $dive['reg'] . '/' . $id : '',
		) );
	}
	if ( $list ) {
		$list[] = dffl_ask_dive_item( array(
			'title' => 'The weight we wear',
			'where' => 'From our dive logs',
			'parts' => array( 'line' => 'In the Caribbean, 12 to 14 pounds each. In dry suits in fresh water, Josh wore 20 to 22 pounds and Amy wore 18. ' . $differ ),
			'met'   => array(),
			'pics'  => array(),
			'extra' => 'How much weight, lead, lb',
			'go'    => '#log',
			'map'   => '',
		) );
	}
	foreach ( $animals as $animal ) {
		$count  = count( $animal['d'] ?? array() );
		$list[] = dffl_ask_dive_item( array(
			'title' => ( empty( $animal['p'] ) ? '' : 'Probably: ' ) . $animal['n'],
			'where' => $count ? sprintf( 1 === $count ? 'Seen on %d dive' : 'Seen on %d dives', $count ) : 'Seen ' . ( 0 === strpos( $animal['also'] ?? '', 'snork' ) ? '' : 'in ' ) . ( $animal['also'] ?? '' ),
			'parts' => array( 'line' => $animal['l'] ?? '' ),
			'met'   => array(),
			'pics'  => empty( $animal['v'] ) ? array() : array( array( '', 'v/' . $animal['v'] . '.jpg' ) ),
			'extra' => $animal['s'] ?? '',
			'go'    => '#wild/' . $animal['id'],
			'map'   => '',
		) );
	}
	return $list;
}

/** Adds the words to match and the one line that the model reads. */
function dffl_ask_dive_item( $item ) {
	$captions     = array_filter( array_column( $item['pics'], 0 ) );
	$item['full'] = trim( implode( ' ', array_filter( array(
		$item['where'] . '.',
		$item['extra'] ? $item['extra'] . '.' : '',
		implode( ' ', $item['parts'] ),
		$item['met'] ? 'Animals we met: ' . implode( ', ', $item['met'] ) . '.' : '',
		$captions ? 'Pictures: ' . implode( '; ', $captions ) . '.' : '',
	) ) ) );
	$item['words'] = array_count_values( dffl_ask_words( $item['title'] . ' ' . $item['title'] . ' ' . $item['full'] ) );
	return $item;
}

/** Words visitors use, and the words the dive log uses. */
function dffl_ask_same_dives() {
	return array(
		'pound' => 'weight', 'lb' => 'weight', 'lead' => 'weight',
		'run' => 'ran', 'swap' => 'traded', 'trade' => 'traded', 'switch' => 'traded', 'deep' => 'deepest', 'cold' => 'coldest', 'long' => 'longest', 'recent' => 'latest', 'newest' => 'latest', 'last' => 'latest last',
		'eel' => 'moray eel', 'ray' => 'stingray skates', 'puffer' => 'pufferfish porcupinefish puffer', 'pufferfish' => 'porcupinefish puffer', 'starfish' => 'star starfish', 'jellyfish' => 'jellyfish',
		'ship' => 'wreck shipwreck', 'shipwreck' => 'wreck', 'boat' => 'boat', 'bad' => 'worst terrible', 'worst' => 'worst terrible', 'favorite' => 'best favorite', 'best' => 'best amazing', 'sick' => 'puked', 'vomit' => 'puked', 'threw' => 'puked',
		'honduras' => 'roatan', 'dr' => 'dominican', 'dominican' => 'dominican bayahibe', 'dog' => 'puppies', 'puppy' => 'puppies', 'bird' => 'pelican heron frigatebird', 'lizard' => 'anole', 'costume' => 'costume halloween',
		'hurt' => 'fell sore painful hurt', 'injur' => 'fell sore painful hurt', 'dark' => 'night dark', 'nemo' => 'anemone', 'dory' => 'dory tang', 'squirrelfish' => 'squirrelfish soldierfish', 'ice' => 'coldest', 'freez' => 'coldest', 'cave' => 'cave crack', 'snorkel' => 'snorkel',
	);
}

/** True when somebody asks what to do. Then the dive log stays out: it says what happened, not what is right. */
function dffl_ask_advice( $question ) {
	if ( preg_match( '~^\s*where\b|\b(can|could) (i|we) (see|find|watch)\b~iu', $question ) && ! preg_match( '~\b(buy|get|need)\b~iu', $question ) ) {
		return false;
	}
	return (bool) preg_match( '~\b((should|can|could|may|do|must|would|will|am|if) (i|we)|(i|we) (should|can|need|want|have to)|is it (ok|okay|safe|fine|bad|normal)|my|need(ed)?|safe(ly|r)?|dangerous|allowed|how to|recommend\w*|buy|cheap\w*|price\w*|cost\w*|worth)\b~iu', $question );
}

/** True when the question sounds like one about a dive we made or an animal we met. */
function dffl_ask_trip( $question ) {
	return (bool) preg_match( '~\b(dives?|dived|dove|diving|snorkel\w*|see|saw|seen|spot(ted)?|meet|met|found|happen\w*|trips?|deepest|coldest|longest|when|where|map|josh|amy|photos?|pictures?|video of|weights?|pounds|lbs?|lead)\b~iu', $question );
}

/** One dive or animal as a result: the parts of its story that hold the question's words. */
function dffl_ask_dive_card( $item, $question, $list ) {
	$weight = dffl_ask_weights( $question, dffl_ask_same_dives() );
	$worth  = array();
	foreach ( $weight as $word => $w ) {
		$held = 0;
		foreach ( $list as $other ) {
			$held += isset( $other['words'][ $word ] ) ? 1 : 0;
		}
		$worth[ $word ] = $w * log( ( count( $list ) + 1 ) / ( $held + 1 ) );
	}
	$score = static function ( $text ) use ( $worth ) {
		return array_sum( array_intersect_key( $worth, array_flip( dffl_ask_words( $text ) ) ) );
	};
	$parts = $item['parts'];
	$names = array_filter( $item['met'], static function ( $name ) use ( $score ) {
		return $score( $name ) > 1;
	} );
	if ( $names ) {
		$parts['met'] = 'We met: ' . implode( ', ', $names ) . '.';
	}
	// The picture whose caption fits best, else the first.
	$pic = $item['pics'][0][1] ?? '';
	$top = 1;
	foreach ( $item['pics'] as $p ) {
		if ( $score( $p[0] ) > $top ) {
			$top = $score( $p[0] );
			$pic = $p[1];
			/* translators: %s: caption of a picture. */
			$parts['pic'] = sprintf( __( 'In the pictures: “%s”', 'dffl' ), trim( $p[0], '"' ) );
		}
	}
	if ( isset( $parts['pic'] ) && $score( $item['title'] ) >= $top ) {
		unset( $parts['pic'] ); // The title says it already.
	}
	$points = array_filter( array_map( $score, $parts ) );
	$keep   = array();
	if ( $points ) {
		arsort( $points );
		$best = max( $points );
		foreach ( $points as $key => $point ) {
			if ( $point >= $best * 0.6 && $point > 1 && count( $keep ) < 2 ) {
				$keep[ $key ] = $parts[ $key ];
			}
		}
	}
	return array(
		'title' => $item['title'],
		'where' => $item['where'],
		'text'  => implode( ' ', $keep ?: array( reset( $parts ) ?: '' ) ),
		'url'   => dffl_dives_url( $item['go'] ),
		'img'   => $pic ? dffl_dives_url( $pic ) : '',
		'map'   => $item['map'] ? dffl_dives_url( $item['map'] ) : '',
	);
}
